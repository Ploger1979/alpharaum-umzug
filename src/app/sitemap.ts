import { MetadataRoute } from 'next';
import { getRuntimeSiteUrl } from '@/lib/preview-mode';

export const dynamic = 'force-dynamic';

type RouteConfig = {
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
};

/**
 * Clean canonical German Sitemap (localePrefix: 'as-needed' -> no duplicate /de prefix).
 */
export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = getRuntimeSiteUrl().replace(/\/+$/, '');
    const now = new Date();

    const routes: RouteConfig[] = [
        { path: '', changeFrequency: 'weekly', priority: 1.0 },
        { path: '/services', changeFrequency: 'weekly', priority: 0.9 },
        { path: '/angebot', changeFrequency: 'weekly', priority: 0.9 },
        { path: '/ueber-uns', changeFrequency: 'monthly', priority: 0.8 },
        { path: '/kontakt', changeFrequency: 'monthly', priority: 0.8 },
        { path: '/impressum', changeFrequency: 'yearly', priority: 0.3 },
        { path: '/datenschutz', changeFrequency: 'yearly', priority: 0.3 },
        { path: '/agb', changeFrequency: 'yearly', priority: 0.3 },
    ];

    return routes.map(({ path, changeFrequency, priority }) => ({
        url: path ? `${baseUrl}${path}` : baseUrl,
        lastModified: now,
        changeFrequency,
        priority,
    }));
}
