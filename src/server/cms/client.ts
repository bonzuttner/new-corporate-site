import "server-only";

/**
 * The only place that talks to the CMS. The API key is read here, at request time, and never leaves the server.
 * Do not add CMS_API_KEY to `env` in next.config.ts: that would copy it into browser code.
 */

const TIMEOUT_MS = 10_000;
const REVALIDATE_SECONDS = 60;

export class CmsError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "CmsError";
    }
}

export type CmsEntry = {
    id: string;
    data: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
};

export type CmsList = {
    data: CmsEntry[];
    meta: { total: number; page: number; limit: number; totalPages: number };
};

/** Address of the CMS without a trailing slash and without `/api`. */
export function cmsBaseUrl(): string {
    const url = process.env.CMS_API_URL?.trim().replace(/\/+$/, "");
    if (!url) throw new CmsError("CMS_API_URL is not set");
    return url;
}

/** `GET /api/content/:contentType`. Successful answers are reused for 60 seconds. */
export async function listEntries(contentType: string, query: Record<string, string>): Promise<CmsList> {
    const key = process.env.CMS_API_KEY?.trim();
    if (!key) throw new CmsError("CMS_API_KEY is not set");

    const url = `${cmsBaseUrl()}/api/content/${contentType}?${new URLSearchParams(query)}`;

    let response: Response;
    try {
        response = await fetch(url, {
            headers: { "x-api-key": key, Accept: "application/json" },
            signal: AbortSignal.timeout(TIMEOUT_MS),
            next: { revalidate: REVALIDATE_SECONDS },
        });
    } catch (error) {
        throw new CmsError(`CMS request for "${contentType}" failed: ${error instanceof Error ? error.message : error}`);
    }

    if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { code?: string } | null;
        throw new CmsError(`CMS answered ${response.status} ${body?.code ?? ""} for "${contentType}"`);
    }

    const body = (await response.json().catch(() => null)) as CmsList | null;
    if (!body || !Array.isArray(body.data) || !body.meta) {
        throw new CmsError(`CMS sent an unexpected answer for "${contentType}"`);
    }
    return body;
}
