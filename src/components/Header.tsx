'use client';

import Link from 'next/link';
import { Menu, X, Zap, Clock, MapPin, Mail, Phone } from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

import { LoginStatus } from './LoginStatus';
import { BrandLogo } from './BrandLogo';
import { SocialLinks } from './SocialLinks';
import { BRAND } from '@/lib/brand';

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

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
        { name: 'Leistungen', href: '/de/services', matchPath: '/de/services', hashId: '' },
        { name: 'Preise', href: '/#angebot-anfragen', matchPath: '', hashId: 'angebot-anfragen' },
        { name: 'Bewertungen', href: '/#bewertungen', matchPath: '', hashId: 'bewertungen' },
        { name: 'Einsatzgebiet', href: '/#einsatzgebiet', matchPath: '', hashId: 'einsatzgebiet' },
        { name: 'FAQ', href: '/#faq', matchPath: '', hashId: 'faq' },
        { name: 'Über uns', href: '/de/ueber-uns', matchPath: '/de/ueber-uns', hashId: '' },
        { name: 'Kontakt', href: '/de/kontakt', matchPath: '/de/kontakt', hashId: '' },
    ];

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hashId: string) => {
        if (!hashId) return;
        const target = document.getElementById(hashId);
        if (target) {
            e.preventDefault();
            setIsMenuOpen(false);
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const isActive = (matchPath: string) => Boolean(matchPath && pathname === matchPath);

    return (
        <header className="print:hidden sticky top-0 z-50 bg-card/95 backdrop-blur-md shadow-xs border-b border-border transition-all duration-300">
            <LoginStatus />

            {/* Top Info Strip (Desktop) */}
            <div className="hidden md:block bg-navy-surface/90 dark:bg-[#0B1411] border-b border-border/80 text-xs text-muted-foreground">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-5">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                            <Clock className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                            Mo–Sa 08:00–20:00 Uhr
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                            Mainz · Wiesbaden · Frankfurt
                        </span>
                    </div>

                    <div className="flex items-center gap-5">
                        <a
                            href={`mailto:${BRAND.email}`}
                            className="inline-flex items-center gap-1.5 font-medium hover:text-foreground dark:hover:text-gold transition-colors"
                        >
                            <Mail className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                            {BRAND.email}
                        </a>
                        <span className="h-3.5 w-px bg-border" aria-hidden="true" />
                        <a
                            href={BRAND.phoneHref}
                            className="inline-flex items-center gap-1.5 font-bold text-foreground hover:text-gold transition-colors"
                        >
                            <Phone className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                            0178 2722300
                        </a>
                        <div className="hidden xl:flex items-center pl-2 border-l border-border">
                            <SocialLinks variant="header" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Navbar */}
            <div className="container max-w-[1440px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-4">
                {/* Brand Logo */}
                <Link href="/de" className="flex items-center group shrink-0" aria-label={`${BRAND.name} Startseite`}>
                    <BrandLogo
                        variant="compact"
                        alt={BRAND.name}
                        className="h-9 sm:h-11 w-auto transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Hauptnavigation">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            onClick={(e) => handleNavClick(e, link.hashId)}
                            className={clsx(
                                'text-sm font-semibold transition-all duration-200 relative py-1 whitespace-nowrap',
                                isActive(link.matchPath)
                                    ? 'text-emerald dark:text-gold'
                                    : 'text-foreground/80 hover:text-foreground dark:hover:text-gold'
                            )}
                        >
                            {link.name}
                            {isActive(link.matchPath) && (
                                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gold rounded-full" />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Right Controls */}
                <div className="hidden lg:flex items-center gap-3 shrink-0">
                    <Link
                        href="/de/angebot"
                        className="group bg-gradient-to-r from-[#E5B842] via-[#D4AF37] to-[#C49624] hover:brightness-105 active:scale-[0.98] text-[#08110D] font-extrabold px-5 py-2.5 rounded-xl shadow-md shadow-[#D4AF37]/25 border border-[#F5D77F]/60 transition-all duration-200 flex items-center gap-2 text-sm whitespace-nowrap"
                    >
                        <Zap className="w-4 h-4 fill-current" />
                        <span>Schnelles Angebot</span>
                    </Link>
                </div>

                {/* Mobile & Tablet Menu Controls */}
                <div className="flex items-center gap-2 lg:hidden">
                    <a
                        href={BRAND.phoneHref}
                        aria-label="Jetzt anrufen"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-navy-surface border border-border text-foreground hover:border-gold transition-colors"
                    >
                        <Phone className="w-4 h-4 text-emerald" />
                    </a>
                    <button
                        type="button"
                        aria-label={isMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
                        className="text-foreground p-2 hover:bg-navy-surface rounded-xl transition-colors"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu with Backdrop Overlay */}
            {isMenuOpen && (
                <>
                    <div
                        className="lg:hidden fixed inset-0 top-[74px] bg-black/55 backdrop-blur-xs z-40"
                        aria-hidden="true"
                        onClick={() => setIsMenuOpen(false)}
                    />
                    <div className="lg:hidden bg-card border-t border-border fixed inset-x-0 top-[74px] max-h-[calc(100dvh-74px)] overflow-y-auto shadow-2xl animate-in fade-in slide-in-from-top-2 z-50">
                        <nav className="flex flex-col p-4 pb-6 space-y-1.5" aria-label="Mobile Navigation">
                            <Link
                                href="/de"
                                onClick={() => setIsMenuOpen(false)}
                                className={clsx(
                                    'p-3 text-base font-semibold rounded-xl transition-colors',
                                    pathname === '/de' || pathname === '/'
                                        ? 'bg-navy-surface text-gold font-bold'
                                        : 'text-foreground hover:bg-navy-surface'
                                )}
                            >
                                Startseite
                            </Link>
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={(e) => {
                                        handleNavClick(e, link.hashId);
                                        setIsMenuOpen(false);
                                    }}
                                    className={clsx(
                                        'p-3 text-base font-semibold rounded-xl transition-colors',
                                        isActive(link.matchPath)
                                            ? 'bg-navy-surface text-gold font-bold'
                                            : 'text-foreground hover:bg-navy-surface'
                                    )}
                                >
                                    {link.name}
                                </Link>
                            ))}

                            <div className="h-px bg-border my-2" />

                            <Link
                                href="/de/angebot"
                                onClick={() => setIsMenuOpen(false)}
                                className="bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#AA7C11] hover:brightness-110 text-[#07140E] p-3.5 rounded-xl font-black text-center shadow-md shadow-[#D7A33D]/20 border border-[#F5D77F]/50 flex items-center justify-center gap-2"
                            >
                                <Zap className="w-4 h-4 fill-current" />
                                Schnelles Angebot
                            </Link>

                            {/* Direct contact details in mobile menu */}
                            <div className="pt-3 flex flex-col items-center gap-1 text-xs text-muted-foreground">
                                <a href={`mailto:${BRAND.email}`} className="hover:text-gold transition-colors">
                                    {BRAND.email}
                                </a>
                                <span>Mo–Sa 08:00–20:00 Uhr · Mainz · Wiesbaden · Frankfurt</span>
                            </div>

                            {/* Social Links below CTA */}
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
