'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Translucent luxury gold "Scroll to Top" button positioned bottom-left.
 * Appears smoothly only when the visitor scrolls down toward the bottom
 * of the page, keeping the right side free for Live-Beratung / WhatsApp.
 */
export default function ScrollToTopButton() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const updateVisibility = () => {
            const scrollTop = window.scrollY;
            const viewportHeight = window.innerHeight;
            const docHeight = document.documentElement.scrollHeight;
            const maxScroll = Math.max(docHeight - viewportHeight, 1);
            const distanceFromBottom = docHeight - (scrollTop + viewportHeight);
            const scrollProgress = scrollTop / maxScroll;

            // Show only after meaningful scrolling AND once the visitor reaches the lower section of the page
            const isNearBottom =
                scrollTop > 350 &&
                (distanceFromBottom <= 750 || scrollProgress >= 0.72);

            setVisible(isNearBottom);
        };

        updateVisibility();
        window.addEventListener('scroll', updateVisibility, { passive: true });
        window.addEventListener('resize', updateVisibility, { passive: true });

        return () => {
            window.removeEventListener('scroll', updateVisibility);
            window.removeEventListener('resize', updateVisibility);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <button
            type="button"
            onClick={scrollToTop}
            aria-label="Nach oben scrollen"
            title="Nach oben"
            className={[
                'fixed bottom-5 left-4 sm:bottom-6 sm:left-6 z-40 print:hidden',
                'w-11 h-11 sm:w-12 sm:h-12 rounded-full',
                'flex items-center justify-center',
                'bg-[#D4AF37]/70 hover:bg-[#D4AF37] backdrop-blur-md',
                'border border-[#E9CE6F]/80 text-[#07261C]',
                'shadow-[0_8px_24px_rgba(15,61,50,0.22)] hover:shadow-[0_10px_28px_rgba(212,175,55,0.42)]',
                'transition-all duration-300 ease-out cursor-pointer',
                'hover:-translate-y-0.5 active:scale-95',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2',
                visible
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 translate-y-4 pointer-events-none',
            ].join(' ')}
        >
            <ArrowUp className="w-5 h-5 stroke-[2.4]" />
        </button>
    );
}
