"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

/** Shown when the CMS cannot be reached. A missing article is a 404 instead. */
export default function ArticleError() {
    const t = useTranslations("topics");
    const common = useTranslations("common");
    const locale = useLocale();

    return (
        <section className="w-full px-6 md:px-10 lg:px-24 py-10 text-center">
            <p className="mb-4">{t("noTopicsFound")}</p>
            <Link href={`/${locale}/topics`} className="text-blue-500 hover:underline">
                {common("backToList")}
            </Link>
        </section>
    );
}
