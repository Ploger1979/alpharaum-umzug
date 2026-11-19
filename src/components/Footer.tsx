'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { BrandLogo } from './BrandLogo';
import { SocialLinks } from './SocialLinks';
import { BRAND } from '@/lib/brand';

export default function Footer() {
    const t = useTranslations('Footer');
    const tHeader = useTranslations('Header');

    const getLocalizedPath = (path: string) => `/de${path}`;

    return (
        <footer className="print:hidden bg-card/95 backdrop-blur-md border-t border-border pt-16 pb-28 md:pb-8 transition-all duration-300">
            <div className="container mx-auto px-4 grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">

                {/* Brand */}
                <div>
                    <Link href="/de" className="inline-block mb-5 group" aria-label={BRAND.name}>
                        <BrandLogo
                            variant="full"
                            alt={`${BRAND.name} – ${BRAND.tagline}`}
                            className="h-14 sm:h-16 w-auto transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                    </Link>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                        {t('about')}
                    </p>
                    <SocialLinks variant="footer" />
                </div>

                {/* Schnellzugriff (Quick Links) */}
                <div>
                    <h4 className="text-foreground font-bold text-lg mb-6">{t('quickLinks')}</h4>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                        <li><Link href={getLocalizedPath('/')} className="hover:text-gold transition-colors">{tHeader('home')}</Link></li>
                        <li><Link href={getLocalizedPath('/ueber-uns')} className="hover:text-gold transition-colors">{tHeader('about_us')}</Link></li>
                        <li><Link href={getLocalizedPath('/services')} className="hover:text-gold transition-colors">{tHeader('services')}</Link></li>
                        <li><Link href={getLocalizedPath('/kontakt')} className="hover:text-gold transition-colors">{tHeader('contact')}</Link></li>
                    </ul>
                </div>

                {/* Legal Links */}
                <div>
                    <h4 className="text-foreground font-bold text-lg mb-6">{t('legal')}</h4>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                        <li><Link href={getLocalizedPath('/impressum')} className="hover:text-gold transition-colors">{t('imprint')}</Link></li>
                        <li><Link href={getLocalizedPath('/datenschutz')} className="hover:text-gold transition-colors">{t('privacy')}</Link></li>
                        <li><Link href={getLocalizedPath('/agb')} className="hover:text-gold transition-colors">{t('terms')}</Link></li>
                        <li><Link href={getLocalizedPath('/widerruf')} className="hover:text-gold transition-colors">{t('revocation')}</Link></li>
                    </ul>
                </div>

                {/* Contact */}
                <div>
                    <h4 className="text-foreground font-bold text-lg mb-6">{t('contact')}</h4>
                    <ul className="space-y-3 text-sm">
                        <li className="flex gap-2 text-muted-foreground">
                            <span className="text-foreground font-medium">{t('address')}:</span>
                            <span>{BRAND.address.street}<br />{BRAND.address.postalCode} {BRAND.address.city}</span>
                        </li>
                        <li className="flex gap-2 text-muted-foreground">
                            <span className="text-foreground font-medium">{t('phone')}:</span>
                            <a href={BRAND.phoneHref} className="hover:text-gold transition-colors">{BRAND.phoneDisplay}</a>
                        </li>
                        <li className="flex gap-2 text-muted-foreground">
                            <span className="text-foreground font-medium">{t('email')}:</span>
                            <a href={`mailto:${BRAND.email}`} className="hover:text-gold transition-colors">{BRAND.email}</a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="container mx-auto px-4 pt-8 border-t border-border text-center text-sm text-muted-foreground pb-8">
                <p>&copy; 2025 - {new Date().getFullYear()} {BRAND.name}. {t('rights')}</p>
            </div>
        </footer>
    );
}
