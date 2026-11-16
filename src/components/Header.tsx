'use client';

import Link from 'next/link';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { ThemeToggle } from './ThemeToggle';
import { LoginStatus } from './LoginStatus';
import { BrandLogo } from './BrandLogo';
import { BRAND } from '@/lib/brand';

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();
    const t = useTranslations('Header');

    // Close menu when route changes
    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    const navLinks = [
        { name: t('home'), href: '' },
        { name: t('about_us'), href: 'ueber-uns' },
        { name: t('services'), href: 'services' },
        { name: t('contact'), href: 'kontakt' },
    ];

    const getLocalizedPath = (path: string) => {
        return path ? `/de/${path}` : `/de`;
    };

    const isActive = (path: string) => pathname === getLocalizedPath(path) || (path === '' && pathname === `/de`);

    return (
        <header className="print:hidden sticky top-0 z-50 bg-card/95 backdrop-blur-md shadow-sm border-b border-border transition-all duration-300">

            {/* Top Bar (Contact Info) */}
            <div className="bg-navy-surface border-b border-border hidden md:block">
                <div className="container mx-auto px-4 py-1.5 flex justify-between items-center gap-6 text-xs font-medium text-foreground">
                    <div className="flex gap-4">
                        <LoginStatus />
                    </div>

                    <div className="flex items-center gap-4 mr-60">
                        <a href={BRAND.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:scale-110 transition-transform">
                            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="12" cy="12" r="12" fill="#1877F2" />
                                <path d="M14.5 12.01h2l0.5-3h-2.5v-2c0-0.75 0.25-1 1-1h1.5v-3h-2.5c-2.5 0-3.5 1.25-3.5 3.5v2.5h-2v3h2v9h3.5v-9z" fill="white" />
                            </svg>
                        </a>
                        <a href={BRAND.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:scale-110 transition-transform">
                            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#instagram-gradient-header)" />
                                <path d="M12 7C9.243 7 7 9.243 7 12S9.243 17 12 17 17 14.757 17 12 14.757 7 12 7ZM12 15C10.346 15 9 13.654 9 12S10.346 9 12 9 15 10.346 15 12 13.654 15 12 15Z" fill="white" />
                                <circle cx="17.5" cy="6.5" r="1.5" fill="white" />
                                <defs>
                                    <linearGradient id="instagram-gradient-header" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                                        <stop offset="0" stopColor="#833AB4" />
                                        <stop offset="0.5" stopColor="#FD1D1D" />
                                        <stop offset="1" stopColor="#FCB045" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </a>
                        <a href={BRAND.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:scale-110 transition-transform bg-black text-white rounded-full p-1 w-5 h-5 flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-3 flex justify-between items-center h-20">

                {/* Logo */}
                <Link href="/de" className="flex items-center group shrink-0" aria-label={`${BRAND.name} Startseite`}>
                    <BrandLogo
                        variant="compact"
                        alt={BRAND.name}
                        className="h-9 sm:h-11 w-auto transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    <nav className="flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={getLocalizedPath(link.href)}
                                className={clsx(
                                    "text-sm font-semibold transition-all duration-200 relative py-1",
                                    isActive(link.href)
                                        ? "text-gold"
                                        : "text-foreground/80 hover:text-foreground dark:hover:text-gold"
                                )}
                            >
                                {link.name}
                                {isActive(link.href) && (
                                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gold rounded-full"></span>
                                )}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />

                        <Link
                            href={getLocalizedPath('angebot')}
                            className="group bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#AA7C11] hover:brightness-110 active:scale-[0.98] text-[#07140E] font-black px-5 py-2.5 rounded-full shadow-md shadow-[#D7A33D]/25 border border-[#F5D77F]/60 transition-all duration-300 transform flex items-center gap-2 text-sm"
                        >
                            <span>Schnelles Angebot</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform stroke-[2.5]" />
                        </Link>
                    </div>
                </div>

                {/* Mobile menu trigger */}
                <div className="flex items-center gap-2 md:hidden">
                    <ThemeToggle />
                    <button
                        type="button"
                        aria-label={isMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
                        className="text-foreground p-2 hover:bg-navy-surface rounded-lg transition-colors"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-card border-t border-border absolute w-full shadow-xl animate-in fade-in slide-in-from-top-2 z-50">
                    <nav className="flex flex-col p-4 space-y-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={getLocalizedPath(link.href)}
                                className={clsx(
                                    "p-3 text-lg font-medium rounded-xl transition-colors flex justify-between items-center",
                                    isActive(link.href)
                                        ? "bg-navy-surface text-gold font-bold"
                                        : "text-foreground hover:bg-navy-surface"
                                )}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {link.name}
                                {isActive(link.href) && <ArrowRight size={18} />}
                            </Link>
                        ))}
                        <div className="h-px bg-border my-2"></div>
                        <Link
                            href={getLocalizedPath('angebot')}
                            onClick={() => setIsMenuOpen(false)}
                            className="bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#AA7C11] hover:brightness-110 text-[#07140E] p-3 rounded-xl font-black text-center shadow-md shadow-[#D7A33D]/20 border border-[#F5D77F]/50 block"
                        >
                            Schnelles Angebot
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}
