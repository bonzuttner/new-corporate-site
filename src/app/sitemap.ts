import { MetadataRoute } from 'next';
import { getAllArticles } from '@/server/cms/content';

// baseUrl and routing
import { baseUrl } from '@/utils/baseUrl';
import { routing } from '@/i18n/routing';

// Rebuilt at most once a minute, so new articles appear without a new deployment.
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const currentDate = new Date().toISOString();
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

    // Define static pages that exist for all locales
    const staticPages = [
        '', // home page
        '/company',
        '/contact',
        '/creative',
        '/members',
        '/recruit',
        '/story',
        '/topics',
        '/privacy-policy',
    ];

    // Generate static URLs for all locales
    const staticUrls: MetadataRoute.Sitemap = [];

    routing.locales.forEach((locale) => {
        staticPages.forEach((page) => {
            const isHomePage = page === '';
            const url = isHomePage
                ? (`${normalizedBaseUrl}/${locale}`)
                : (`${normalizedBaseUrl}/${locale}${page}`);

            staticUrls.push({
                url,
                lastModified: currentDate,
                changeFrequency: "daily",
                priority: isHomePage ? 1.0 : 0.8,
            });
        });
    });

    // Generate dynamic blog URLs for all locales
    const dynamicBlogUrls: MetadataRoute.Sitemap = [];


    try {
        const articles = await getAllArticles();

        // Generate public article page URLs for each locale
        routing.locales.forEach((locale) => {
            articles.forEach((article) => {
                dynamicBlogUrls.push({
                    url: `${normalizedBaseUrl}/${locale}/topics/article/${encodeURIComponent(article.slug)}`,
                    lastModified: article.updatedAt || currentDate,
                    changeFrequency: "weekly",
                    priority: 0.7,
                });
            });
        });
    } catch (error) {
        console.error("Error fetching articles:", error);
    }

    return [
        ...staticUrls,
        ...dynamicBlogUrls
    ];
}
