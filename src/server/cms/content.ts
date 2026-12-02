import "server-only";
import { cmsBaseUrl, listEntries, type CmsEntry } from "./client";

/** Content type, field and relation names as they must exist in the CMS (see README). */
const CATEGORY = "category";
const ARTICLE = "article";

/** Articles per page on the Topics list. */
const PAGE_SIZE = 25;
const MAX_CMS_LIMIT = 100;

export type SiteCategory = { id: string; Name: string };

export type SiteArticleSummary = {
    id: string;
    Title: string;
    /** Article addresses are built from the title, so Japanese titles work unchanged. */
    slug: string;
    publishedAt: string;
    updatedAt: string;
    category: SiteCategory | null;
};

export type SiteArticle = SiteArticleSummary & {
    Body: string;
    seo_info: Record<string, unknown> | null;
};

const text = (value: unknown): string => (typeof value === "string" ? value : "");

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

function toCategory(entry: CmsEntry): SiteCategory {
    return { id: entry.id, Name: text(entry.data.name) };
}

function toSummary(entry: CmsEntry): SiteArticleSummary {
    const { title, publishedAt, category } = entry.data;
    return {
        id: entry.id,
        Title: text(title),
        slug: text(title),
        publishedAt: text(publishedAt) || entry.createdAt,
        updatedAt: entry.updatedAt,
        // A populated relation is a whole entry, or null.
        category: isRecord(category) && isRecord(category.data) ? toCategory(category as CmsEntry) : null,
    };
}

/**
 * The CMS sends media addresses relative to itself unless its PUBLIC_URL is set.
 * On this website they have to point at the CMS.
 */
function absoluteMediaUrls(html: string): string {
    if (!html) return "";
    const origin = new URL(cmsBaseUrl()).origin;
    return html.replace(/(\s(?:src|href)=")(\/api\/media\/)/g, `$1${origin}$2`);
}

/** All published categories, oldest first. */
export async function getCategories(): Promise<SiteCategory[]> {
    const { data } = await listEntries(CATEGORY, {
        sort: "createdAt",
        order: "asc",
        limit: String(MAX_CMS_LIMIT),
    });
    return data.map(toCategory).filter((category) => category.Name);
}

/** One page of the article list, newest first, optionally of one category. */
export async function getArticles({ categoryId, page = 1 }: { categoryId?: string; page?: number } = {}) {
    const { data, meta } = await listEntries(ARTICLE, {
        sort: "publishedAt",
        order: "desc",
        populate: "category",
        page: String(page),
        limit: String(PAGE_SIZE),
        ...(categoryId ? { "filter[category][eq]": categoryId } : {}),
    });
    return {
        data: data.map(toSummary).filter((article) => article.Title),
        meta: {
            pagination: { page: meta.page, pageSize: meta.limit, pageCount: meta.totalPages, total: meta.total },
        },
    };
}

/** Every published article, for the sitemap. */
export async function getAllArticles(): Promise<SiteArticleSummary[]> {
    const articles: SiteArticleSummary[] = [];
    let page = 1;
    let totalPages = 1;
    do {
        const result = await listEntries(ARTICLE, {
            sort: "createdAt",
            order: "asc",
            page: String(page),
            limit: String(MAX_CMS_LIMIT),
        });
        articles.push(...result.data.map(toSummary).filter((article) => article.Title));
        totalPages = result.meta.totalPages;
        page += 1;
    } while (page <= totalPages);
    return articles;
}

/** The article a `/topics/article/[slug]` address names, or null when there is none. */
export async function getArticleByRouteSlug(routeSlug: string): Promise<SiteArticle | null> {
    let title: string;
    try {
        title = decodeURIComponent(routeSlug);
    } catch {
        title = routeSlug; // A title containing a lone "%".
    }
    // Longer than a CMS text field holds by default, so it cannot be a title.
    if (!title || title.length > 255) return null;

    const { data } = await listEntries(ARTICLE, { "filter[title][eq]": title, populate: "category", limit: "1" });
    const entry = data[0];
    if (!entry) return null;

    return {
        ...toSummary(entry),
        Body: absoluteMediaUrls(text(entry.data.body)),
        seo_info: isRecord(entry.data.seoInfo) ? entry.data.seoInfo : null,
    };
}
