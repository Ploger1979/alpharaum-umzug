import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import AppInstallBanner from "@/components/AppInstallBanner";
import type { Metadata } from 'next';
import Script from 'next/script';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { getTranslations } from 'next-intl/server';
import { BRAND } from '@/lib/brand';
import { getRuntimeSiteUrl, isPreviewModeServer } from '@/lib/preview-mode';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });

  const isPreview = isPreviewModeServer();
  const siteUrl = getRuntimeSiteUrl();
  const ogImageUrl = `${siteUrl}${BRAND.logos.og}`;
  const iconUrl = `${siteUrl}${BRAND.logos.icon}`;
  const fullLogoUrl = `${siteUrl}${BRAND.logos.fullLight}`;

  return {
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: siteUrl,
    },
    ...(isPreview
      ? {
          robots: {
            index: false,
            follow: false,
            nocache: true,
            googleBot: {
              index: false,
              follow: false,
              noimageindex: true,
            },
          },
        }
      : {}),
    title: {
      default: t('title'),
      template: `%s | ${BRAND.name} Umzug`,
    },
    description: t('description'),
    keywords: t('keywords'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: siteUrl,
      siteName: `${BRAND.name} Umzug`,
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: `${BRAND.name} Umzug – ${BRAND.tagline}`,
        },
      ],
      locale: 'de_DE',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [ogImageUrl],
    },
    ...(isPreview
      ? {}
      : {
          verification: {
            google: '2IhAGtUCnfAXY5Wg_9tDrCqUw7TbpeUSHnD8Pd4lr0M',
          },
        }),
    icons: {
      icon: [
        { url: BRAND.logos.icon, sizes: '512x512', type: 'image/png' },
        { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: iconUrl,
    },
    manifest: '/manifest.json?v=4',
    appleWebApp: {
      capable: true,
      title: `${BRAND.name} Umzug`,
      statusBarStyle: 'black-translucent',
    },
    other: {
      'structured-data': JSON.stringify({
        "@context": "https://schema.org",
        "@type": ["MovingCompany", "LocalBusiness"],
        "name": `${BRAND.name} Umzug`,
        "alternateName": BRAND.name,
        "slogan": BRAND.tagline,
        "image": [fullLogoUrl],
        "@id": siteUrl,
        "url": siteUrl,
        "telephone": "+491782722300",
        "email": BRAND.email,
        "priceRange": "€€",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": BRAND.address.street,
          "addressLocality": BRAND.address.city,
          "postalCode": BRAND.address.postalCode,
          "addressCountry": BRAND.address.country
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 50.0076,
          "longitude": 8.2831
        },
        "areaServed": [
          { "@type": "City", "name": "Mainz" },
          { "@type": "City", "name": "Wiesbaden" },
          { "@type": "City", "name": "Frankfurt am Main" },
          { "@type": "Country", "name": "Deutschland" }
        ],
        "openingHoursSpecification": {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
          ],
          "opens": "08:00",
          "closes": "20:00"
        }
      })
    }
  };
}

export const viewport = {
  themeColor: '#FAF8F5',
  colorScheme: 'light' as const,
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate that the incoming `locale` parameter is valid - ONLY DE ALLOWED NOW
  if (locale !== 'de') {
    notFound();
  }

  // Providing all messages to the client
  const messages = await getMessages();

  const siteUrl = getRuntimeSiteUrl();

  return (
    <html lang="de" dir="ltr" className="light" style={{ colorScheme: 'light' }} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": ["MovingCompany", "LocalBusiness"],
                  "@id": `${siteUrl}/#organization`,
                  "name": `${BRAND.name} Umzug`,
                  "alternateName": [BRAND.name, "alpharaum-umzug.de"],
                  "slogan": BRAND.tagline,
                  "description": "Privat- & Firmenumzüge, fachgerechte Möbelmontage sowie besenreine Entrümpelungen in Mainz, Wiesbaden, Frankfurt & bundesweit zum garantierten Festpreis.",
                  "image": [`${siteUrl}${BRAND.logos.og}`, `${siteUrl}${BRAND.logos.fullLight}`],
                  "logo": `${siteUrl}${BRAND.logos.icon}`,
                  "url": siteUrl,
                  "telephone": "+491782722300",
                  "email": BRAND.email,
                  "priceRange": "€€",
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": BRAND.address.street,
                    "addressLocality": BRAND.address.city,
                    "postalCode": BRAND.address.postalCode,
                    "addressCountry": BRAND.address.country
                  },
                  "geo": {
                    "@type": "GeoCoordinates",
                    "latitude": 50.0076,
                    "longitude": 8.2831
                  },
                  "sameAs": [
                    BRAND.social.facebook,
                    BRAND.social.instagram,
                    BRAND.social.tiktok
                  ],
                  "areaServed": [
                    { "@type": "City", "name": "Mainz" },
                    { "@type": "City", "name": "Wiesbaden" },
                    { "@type": "City", "name": "Frankfurt am Main" },
                    { "@type": "AdministrativeArea", "name": "Rhein-Main-Gebiet" },
                    { "@type": "Country", "name": "Deutschland" }
                  ],
                  "openingHoursSpecification": {
                    "@type": "OpeningHoursSpecification",
                    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                    "opens": "08:00",
                    "closes": "20:00"
                  },
                  "hasOfferCatalog": {
                    "@type": "OfferCatalog",
                    "name": "Umzugs- & Entrümpelungsleistungen",
                    "itemListElement": [
                      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Privatumzug zum Festpreis" } },
                      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Firmen- & Büroumzug" } },
                      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Besenreine Entrümpelung inkl. Entsorgung" } },
                      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Möbelmontage & Packservice" } },
                      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Hausmeisterservice & Objektpflege" } }
                    ]
                  }
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}/#website`,
                  "url": siteUrl,
                  "name": `${BRAND.name} Umzug`,
                  "inLanguage": "de-DE",
                  "publisher": { "@id": `${siteUrl}/#organization` }
                },
                {
                  "@type": "FAQPage",
                  "mainEntity": [
                    {
                      "@type": "Question",
                      "name": "Wie setzen sich Ihre Preise zusammen – Stundenbasis oder Festpreis?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Für Privatkunden bieten wir flexible Stundenpreise (LKW 3,5 t inkl. Fahrer 69 €/Std., jeder zusätzliche Träger 35 €/Std., 2,00 €/km ab Beladestelle – inkl. MwSt.) oder einen verbindlichen Festpreis nach Fotos/Video per WhatsApp oder kostenloser Besichtigung. Für Gewerbekunden erstellen wir individuelle Angebote."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "Wie und wann erfolgt die Bezahlung?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Sie erhalten eine ordentliche Rechnung mit ausgewiesener MwSt. (19 %). Die Zahlung erfolgt bequem per Überweisung innerhalb von 7 Tagen ohne Abzug."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "Übernimmt Alpharaum auch Möbelmontage, Packservice und Hausmeisterservice?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Selbstverständlich. Unser Team übernimmt fachgerechte De- und Montage, Packservice, besenreine Entrümpelungen inkl. Entsorgung sowie zuverlässigen Hausmeisterservice im Rhein-Main-Gebiet."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "Ist mein Umzugsgut während des Transports versichert?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Ja, Alpharaum Umzug arbeitet voll versichert und lizenziert für maximalen Schutz Ihrer Möbel und Wertsachen."
                      }
                    }
                  ]
                }
              ]
            })
          }}
        />
      </head>
      <body
        className={`
            ${geistSans.variable} ${geistMono.variable}
            antialiased transition-colors duration-300
            font-sans
            bg-background text-foreground
        `}
      >
        <NextIntlClientProvider messages={messages}>
          <Script id="register-sw" strategy="afterInteractive">
            {`
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js');
                });
              }
            `}
          </Script>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            forcedTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <div className="flex flex-col min-h-screen">
              <Header />
              <main className="flex-grow">
                {children}
              </main>
              <Footer />
              <Chatbot />
              <AppInstallBanner />
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
