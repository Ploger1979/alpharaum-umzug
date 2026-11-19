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
import { SocialLinks } from './SocialLinks';
import { BRAND } from '@/lib/brand';

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();
    const t = useTranslations('Header');

    // Close menu when route changes
    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    // Notify floating widgets & lock background scroll when mobile menu is open
    useEffect(() => {
        if (typeof window === 'undefined') return;
        window.dispatchEvent(new CustomEvent('mobile-menu-toggle', { detail: { open: isMenuOpen } }));
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
            window.dispatchEvent(new CustomEvent('mobile-menu-toggle', { detail: { open: false } }));
        };
    }, [isMenuOpen]);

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
            <LoginStatus />

            <div className="container mx-auto px-4 py-3 flex justify-between items-center gap-4 h-20">

                {/* Logo */}
                <Link href="/de" className="flex items-center group shrink-0" aria-label={`${BRAND.name} Startseite`}>
                    <BrandLogo
                        variant="compact"
                        alt={BRAND.name}
                        className="h-9 sm:h-11 w-auto transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                </Link>

                {/* Desktop Center Social Links (fills empty space cleanly on lg+ screens) */}
                <div className="hidden lg:flex items-center">
                    <SocialLinks variant="header" />
                </div>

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

            {/* Mobile Menu with Backdrop Overlay */}
            {isMenuOpen && (
                <>
                    <div
                        className="md:hidden fixed inset-0 top-20 bg-black/55 backdrop-blur-xs z-40"
                        aria-hidden="true"
                        onClick={() => setIsMenuOpen(false)}
                    />
                    <div className="md:hidden bg-card border-t border-border fixed inset-x-0 top-20 max-h-[calc(100dvh-5rem)] overflow-y-auto shadow-2xl animate-in fade-in slide-in-from-top-2 z-50">
                        <nav className="flex flex-col p-4 pb-6 space-y-2" aria-label="Mobile Navigation">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={getLocalizedPath(link.href)}
                                    className={clsx(
                                        "p-3 text-lg font-medium rounded-xl transition-colors flex justify-between items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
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
                                className="bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#AA7C11] hover:brightness-110 text-[#07140E] p-3.5 rounded-xl font-black text-center shadow-md shadow-[#D7A33D]/20 border border-[#F5D77F]/50 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                                Schnelles Angebot
                            </Link>

                            {/* Social Links below Quote CTA */}
                            <div className="pt-4 mt-2 border-t border-border flex flex-col items-center gap-2.5">
                                <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                    Folgen Sie uns
                                </span>
                                <SocialLinks variant="mobile-menu" />
                            </div>
                        </nav>
                    </div>
                </>
            )}
        </header>
    );
}
