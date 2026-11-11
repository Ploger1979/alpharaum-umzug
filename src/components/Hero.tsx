import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function Hero() {
    const t = useTranslations('Hero');

    return (
        <section className="relative min-h-[600px] xl:min-h-[700px] flex items-center py-16 md:py-24 overflow-hidden transition-colors duration-500 bg-[#0B1522]">

            {/* Hero Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B1522]/95 via-[#0B2742]/70 to-[#0B1522]/30 z-10" />
                <Image
                    src="/brand-vans-hero.jpg"
                    alt={`${BRAND.name} Umzugsfahrzeuge`}
                    fill
                    className="object-cover object-top lg:object-[75%_top]"
                    priority
                />
            </div>

            {/* Foreground Content */}
            <div className="container mx-auto px-4 relative z-20">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    <div className="lg:w-[60%] xl:w-[52%] space-y-6 lg:space-y-8 text-center lg:text-left drop-shadow-2xl">

                        <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md shadow-sm border border-[#D7A33D]/40 text-[#F1F5F9] font-bold text-xs sm:text-sm tracking-widest uppercase">
                            <span className="w-2 h-2 rounded-full bg-[#D7A33D]" />
                            {t('trust')}
                        </div>

                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#F1F5F9] leading-[1.15] drop-shadow-lg">
                            {t('title')} <br />
                            <span className="text-[#D7A33D]">
                                {t('subtitle')}
                            </span>
                        </h1>

                        <p className="text-xl text-[#F1F5F9]/90 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                            {t('desc')}
                        </p>

                        <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1">
                            <div className="flex items-center gap-2 bg-[#14263B]/80 hover:bg-[#14263B] transition-colors backdrop-blur-md p-3 px-4 rounded-xl shadow-sm border border-white/15">
                                <div className="text-xl">🚛</div>
                                <div className="text-sm font-bold text-[#F1F5F9] leading-tight">{t.rich('fastTransport', { br: () => <br /> })}</div>
                            </div>
                            <div className="flex items-center gap-2 bg-[#14263B]/80 hover:bg-[#14263B] transition-colors backdrop-blur-md p-3 px-4 rounded-xl shadow-sm border border-white/15">
                                <div className="text-xl">🛡️</div>
                                <div className="text-sm font-bold text-[#F1F5F9] leading-tight">{t.rich('fullyInsured', { br: () => <br /> })}</div>
                            </div>
                            <div className="flex items-center gap-2 bg-[#14263B]/80 hover:bg-[#14263B] transition-colors backdrop-blur-md p-3 px-4 rounded-xl shadow-sm border border-white/15">
                                <div className="text-xl">💶</div>
                                <div className="text-sm font-bold text-[#F1F5F9] leading-tight">{t.rich('fairPrices', { br: () => <br /> })}</div>
                            </div>
                        </div>

                        <div className="pt-2 flex flex-wrap justify-center lg:justify-start gap-4">
                            <Link
                                href="/de/angebot"
                                className="inline-flex items-center gap-2 bg-gold hover:bg-gold-hover text-gold-foreground font-extrabold px-7 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 text-base"
                            >
                                <span>Jetzt Angebot anfordern</span>
                                <ArrowRight size={18} />
                            </Link>
                        </div>

                    </div>

                </div>
            </div>

        </section>
    );
}
