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
 * Renders the theme-aware Alpharaum logo using CSS `.dark` rules so there is
 * zero flash or hydration mismatch on initial page load.
 */
export function BrandLogo({
    variant = 'compact',
    forceLight = false,
    className,
    alt = `${BRAND.name} Logo`,
}: BrandLogoProps) {
    const srcMap: Record<BrandLogoVariant, { light: string; dark: string }> = {
        compact: { light: BRAND.logos.compactLight, dark: BRAND.logos.compactDark },
        full: { light: BRAND.logos.fullLight, dark: BRAND.logos.fullDark },
        emblem: { light: BRAND.logos.emblemLight, dark: BRAND.logos.emblemDark },
    };

    const { light, dark } = srcMap[variant];

    if (forceLight) {
        return (
            <img
                src={light}
                alt={alt}
                className={clsx('object-contain select-none', className)}
            />
        );
    }

    return (
        <>
            <img
                src={light}
                alt={alt}
                className={clsx('object-contain select-none dark:hidden', className)}
            />
            <img
                src={dark}
                alt={alt}
                className={clsx('object-contain select-none hidden dark:block', className)}
            />
        </>
    );
}

