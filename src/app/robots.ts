import { MetadataRoute } from 'next';
import { getRuntimeSiteUrl, isPreviewModeServer } from '@/lib/preview-mode';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
    const siteUrl = getRuntimeSiteUrl();
    const isPreview = isPreviewModeServer();

    // IMPORTANT: Never set `disallow: '/'` in preview mode, because blocking crawlers
    // in robots.txt prevents them from fetching pages and reading `X-Robots-Tag: noindex`
    // and `<meta name="robots" content="noindex, nofollow">`.
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/admin/', '/invoice/', '/private/'],
            },
        ],
        ...(isPreview ? {} : { sitemap: `${siteUrl}/sitemap.xml` }),
    };
}
