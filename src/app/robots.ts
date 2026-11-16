import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin/', '/invoice/', '/private/'],
        },
        sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://alpharaum-umzug.de'}/sitemap.xml`,
    }
}
