'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import AppInstallBanner from '@/components/AppInstallBanner';
import ScrollToTopButton from '@/components/ScrollToTopButton';

/**
 * Wraps public website pages with Header, Footer, Chatbot, and PWA Install Banner.
 * Inside `/admin` routes, hides all public website chrome so the dedicated
 * Alpharaum Admin 2.0 Dashboard has a clean, distraction-free workspace.
 */
export default function PublicSiteShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname() || '';
    const isAdminRoute = /^\/(?:[a-z]{2}\/)?(?:admin|invoice)(?:\/|$)/.test(pathname);

    if (isAdminRoute) {
        return <>{children}</>;
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer />
            <ScrollToTopButton />
            <Chatbot />
            <AppInstallBanner />
        </div>
    );
}
