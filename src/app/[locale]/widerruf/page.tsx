import { useTranslations } from 'next-intl';
import Image from 'next/image';
import WiderrufForm from '@/components/WiderrufForm';

export default function WiderrufPage() {
    const t = useTranslations('Legal');

    return (
        <div className="relative min-h-screen font-sans text-foreground selection:bg-gold/30">
            {/* Fixed Fullscreen Background Image */}
            <div className="fixed inset-0 w-full h-full -z-10">
                <Image 
                    src="/widerruf-hero.png" 
                    alt="Widerrufsbelehrung Alpharaum" 
                    fill 
                    className="object-cover object-center scale-105"
                    quality={100}
                    priority
                />
                {/* Theme-Adaptive Overlay */}
                <div className="absolute inset-0 bg-[#FAF8F5]/92 dark:bg-[#0B1411]/92 backdrop-blur-md transition-colors duration-300"></div>
            </div>

            {/* Scrollable Content Area */}
            <main className="relative z-10 container mx-auto px-4 max-w-4xl py-24 md:py-32 print:py-0 print:px-0 print:max-w-none">
                <div className="text-center mb-12 print:hidden">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl uppercase tracking-wider font-black text-foreground drop-shadow-sm">
                        {t('revocationTitle')}
                    </h1>
                    <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-[#D7A33D] to-transparent mx-auto mt-6 rounded-full opacity-90"></div>
                </div>

                {/* Interactive Widerruf Component */}
                <WiderrufForm />
            </main>
        </div>
    );
}
