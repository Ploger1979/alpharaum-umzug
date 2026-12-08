import clsx from 'clsx';
import { BRAND } from '@/lib/brand';

type BrandLogoVariant = 'compact' | 'full' | 'emblem';

interface BrandLogoProps {
    variant?: BrandLogoVariant;
    forceLight?: boolean;
    className?: string;
    alt?: string;
}

/**
 * Renders the crisp light-mode Alpharaum brand logo.
 */
export function BrandLogo({
    variant = 'compact',
    className,
    alt = `${BRAND.name} Logo`,
}: BrandLogoProps) {
    const srcMap: Record<BrandLogoVariant, string> = {
        compact: BRAND.logos.compactLight,
        full: BRAND.logos.fullLight,
        emblem: BRAND.logos.emblemLight,
    };

    return (
        <img
            src={srcMap[variant]}
            alt={alt}
            className={clsx('object-contain select-none', className)}
        />
    );
}

