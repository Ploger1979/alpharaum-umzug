'use client';

import ServiceCards from '@/components/ServiceCards';
import MovingLabels from '@/components/MovingLabels';
import GallerySlider from '@/components/GallerySlider';
import PricingAndDetails from '@/components/PricingAndDetails';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Check, Phone, Mail, Globe } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function ServicesPage() {
    const t = useTranslations('ServicesPage');

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            
            <main className="py-12 md:py-20">
                <div className="container mx-auto px-4">
                    
                    {/* Alpharaum Services Split Banner (Rebranded Sprinter Photo + Crisp Brand Info) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="relative w-full max-w-5xl mx-auto mb-12 overflow-hidden rounded-[2.5rem] shadow-2xl border-4 border-card bg-white grid grid-cols-1 lg:grid-cols-12"
                    >
                        {/* Left: Real Rebranded Alpharaum Sprinter & Crew Photo */}
                        <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[400px] bg-muted">
                            <Image
                                src="/brand/services-sprinter-alpharaum.jpg"
                                alt="Alpharaum Umzug Transporter und Team im Einsatz"
                                fill
                                unoptimized
                                priority
                                className="object-cover object-center"
                                sizes="(max-width: 1024px) 100vw, 60vw"
                            />
                        </div>

                        {/* Right: Crisp Brand Headline, Bullets & Contact Details */}
                        <div className="lg:col-span-5 p-7 sm:p-9 lg:p-10 flex flex-col justify-center bg-[#FAF8F5]">
                            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-[#0A241C] leading-[1.12] tracking-tight uppercase mb-6">
                                WENIGER CHAOS.
                                <br />
                                MEHR RAUM
                                <br />
                                FÜR NEUES.
                            </h2>

                            <ul className="space-y-3 mb-7">
                                {[
                                    'Strukturierte Umzüge',
                                    'Besenreine Entrümpelung',
                                    'Transport & Möbelmontage',
                                ].map((item) => (
                                    <li key={item} className="flex items-center gap-3 text-base sm:text-lg font-extrabold text-[#0A241C]">
                                        <Check className="w-5 h-5 text-[#C8962E] shrink-0" strokeWidth={3} />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className="space-y-2.5 pt-5 border-t border-border text-sm sm:text-base font-extrabold text-[#0A241C]">
                                <a
                                    href={BRAND.phoneHref}
                                    className="flex items-center gap-3 hover:text-emerald transition-colors"
                                >
                                    <Phone className="w-4 h-4 text-[#0F3D32] shrink-0" />
                                    <span>0178 2722300</span>
                                </a>
                                <a
                                    href={`mailto:${BRAND.email}`}
                                    className="flex items-center gap-3 hover:text-emerald transition-colors"
                                >
                                    <Mail className="w-4 h-4 text-[#0F3D32] shrink-0" />
                                    <span>{BRAND.email}</span>
                                </a>
                                <div className="flex items-center gap-3">
                                    <Globe className="w-4 h-4 text-[#0F3D32] shrink-0" />
                                    <span>www.{BRAND.websiteDomain}</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Integrated Professional Heading - Clean and Single */}
                    <div className="text-center max-w-4xl mx-auto mb-12">
                        <motion.h1 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-4xl md:text-5xl font-black text-foreground mb-4 tracking-tight"
                        >
                            {t('heroTitle')}
                        </motion.h1>
                        <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="text-lg md:text-xl text-muted-foreground font-medium leading-relaxed"
                        >
                            {t('heroSubtitle').split(' – ')[0]}
                        </motion.p>
                    </div>

                    {/* Main Content Area - Direct and Focused on Services */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="bg-card p-8 md:p-14 rounded-[4rem] shadow-xl border border-border mb-20"
                    >
                        {/* No redundant introductory text - Start directly with content */}
                        <ServiceCards showHeading={false} />
                    </motion.div>

                    {/* NEW INNOVATIVE SECTION: COLOR CODED LABELS */}
                    <div className="mb-20">
                        <MovingLabels />
                    </div>

                    {/* PROFESSIONAL IMAGE GALLERY SLIDER */}
                    <div className="mb-20">
                        <GallerySlider />
                    </div>

                    {/* Detailed Pricing & List */}
                    <div className="mb-20">
                        <PricingAndDetails />
                    </div>

                    {/* Professional Contact CTA */}
                    <section className="max-w-4xl mx-auto text-center">
                        <div className="p-12 md:p-16 rounded-[4rem] bg-card border border-border shadow-2xl">
                            <h2 className="text-3xl md:text-4xl font-black mb-6 text-foreground">{t('customReq')}</h2>
                            <p className="text-lg text-muted-foreground mb-10">
                                {t('customDesc')}
                            </p>
                            <div className="flex justify-center">
                                <a href="https://wa.me/491782722300" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black py-4 px-10 rounded-2xl shadow-xl transition-all transform hover:-translate-y-1 hover:scale-105 text-lg">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                    </svg>
                                    <span>{t('whatsapp')}</span>
                                </a>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}
