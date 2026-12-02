'use client';

import React from 'react';
import clsx from 'clsx';
import { BRAND } from '@/lib/brand';

interface SocialLinksProps {
    variant?: 'header' | 'mobile-menu' | 'footer';
    onDarkSurface?: boolean;
    className?: string;
}

const SOCIAL_ITEMS = [
    {
        name: 'Facebook',
        href: BRAND.social.facebook,
        ariaLabel: `${BRAND.name} auf Facebook besuchen (öffnet in neuem Tab)`,
        icon: (
            <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
            >
                <path d="M13.5 21v-7.5h2.55l.45-3H13.5V8.625c0-.87.24-1.463 1.49-1.463H16.6V4.48A21.5 21.5 0 0 0 14.27 4.35c-2.31 0-3.89 1.41-3.89 4v2.15H7.75v3h2.63V21h3.12z" />
            </svg>
        ),
    },
    {
        name: 'Instagram',
        href: BRAND.social.instagram,
        ariaLabel: `${BRAND.name} auf Instagram besuchen (öffnet in neuem Tab)`,
        icon: (
            <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
            >
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
        ),
    },
    {
        name: 'TikTok',
        href: BRAND.social.tiktok,
        ariaLabel: `${BRAND.name} auf TikTok besuchen (öffnet in neuem Tab)`,
        icon: (
            <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
            >
                <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743 2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
            </svg>
        ),
    },
] as const;

export function SocialLinks({ variant = 'footer', onDarkSurface = false, className }: SocialLinksProps) {
    const sizeClasses =
        variant === 'header'
            ? 'w-7 h-7 rounded-full'
            : 'w-11 h-11 rounded-xl'; // 44x44px touch target for mobile-menu & footer

    const gapClasses =
        variant === 'header'
            ? 'gap-2.5'
            : variant === 'mobile-menu'
                ? 'gap-3 justify-center'
                : 'gap-3';

    return (
        <div
            className={clsx('flex items-center', gapClasses, className)}
            role="group"
            aria-label="Soziale Medien"
        >
            {SOCIAL_ITEMS.map((item) => (
                <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                    title={item.name}
                    className={clsx(
                        'inline-flex items-center justify-center border transition-all duration-200',
                        onDarkSurface
                            ? 'bg-white/8 text-[#F5D77F] border-white/15 hover:bg-[#6EE7B7]/20 hover:text-[#A7F3D0] hover:border-[#6EE7B7]/55 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#34D399]/20'
                            : [
                                'bg-[#EFE6D5] text-[#8A6314] border-[#D4AF37]/45 shadow-xs',
                                'dark:bg-[#1A2E26] dark:text-[#F5D77F] dark:border-[#233B31]',
                                'hover:bg-[#0F3D32]/12 hover:text-[#0F3D32] hover:border-[#0F3D32]/35 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0F3D32]/15',
                                'dark:hover:bg-[#6EE7B7]/20 dark:hover:text-[#A7F3D0] dark:hover:border-[#6EE7B7]/55 dark:hover:shadow-[#34D399]/20',
                            ],
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] dark:focus-visible:ring-[#F5D77F] focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                        'active:scale-95',
                        sizeClasses
                    )}
                >
                    <span className={variant === 'header' ? 'scale-90' : ''}>
                        {item.icon}
                    </span>
                </a>
            ))}
        </div>
    );
}
