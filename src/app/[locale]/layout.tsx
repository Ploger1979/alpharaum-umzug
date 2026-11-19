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
import { getRuntimeSiteUrl, isPreviewModeServer, isPreviewModeUI } from '@/lib/preview-mode';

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
    title: isPreview ? `[Vorschau] ${t('title')}` : t('title'),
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
          width: 1200,
          height: 630,
          alt: `${BRAND.name} Umzug – ${BRAND.tagline}`,
        },
      ],
      locale: locale,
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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6F8FB' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1522' },
  ],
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
  const showPreviewBanner = isPreviewModeServer() || isPreviewModeUI();

  return (
    <html lang="de" dir="ltr" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["MovingCompany", "LocalBusiness"],
              "name": `${BRAND.name} Umzug`,
              "alternateName": BRAND.name,
              "slogan": BRAND.tagline,
              "image": [`${siteUrl}${BRAND.logos.fullLight}`],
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
              "areaServed": [
                { "@type": "City", "name": "Mainz" },
                { "@type": "City", "name": "Wiesbaden" },
                { "@type": "City", "name": "Frankfurt am Main" },
                { "@type": "Country", "name": "Deutschland" }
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
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="flex flex-col min-h-screen">
              {showPreviewBanner && (
                <div
                  role="status"
                  className="print:hidden bg-[#0F3D32] text-[#F5D77F] border-b border-[#D4AF37]/40 px-4 py-1.5 text-center text-xs font-semibold tracking-wide"
                >
                  Vorschau-Modus (Testumgebung) – E-Mail-, WhatsApp- &amp; KI-Anfragen werden nur simuliert.
                </div>
              )}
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
