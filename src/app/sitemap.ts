import { MetadataRoute } from 'next'
import { getRuntimeSiteUrl } from '@/lib/preview-mode'

export const dynamic = 'force-dynamic'

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = getRuntimeSiteUrl()
    const locales = ['de']
    const routes = [
        '',
        '/ueber-uns',
        '/services',
        '/angebot',
        '/kontakt',
        '/impressum',
        '/datenschutz',
        '/agb',
        '/widerruf',
    ]

    const sitemapList: MetadataRoute.Sitemap = []

    for (const locale of locales) {
        for (const route of routes) {
            sitemapList.push({
                url: `${baseUrl}/${locale}${route}`,
                lastModified: new Date(),
                changeFrequency: 'weekly',
                priority: route === '' ? 1.0 : 0.8,
            })
        }
    }

    // Add root URL explicitly
    sitemapList.push({
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 1.0,
    })

    return sitemapList
}
