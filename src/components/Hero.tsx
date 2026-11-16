'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, Package, Home, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function Hero() {
    return (
        <section className="relative overflow-hidden py-10 lg:py-16 transition-colors duration-500 bg-background">

            {/* Subtle warm luxury ambient glow in background (non-intrusive) */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D7A33D]/10 dark:bg-[#D7A33D]/5 rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="absolute bottom-0 left-10 w-80 h-80 bg-[#0F3D32]/5 dark:bg-[#E5B842]/5 rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="container mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">

                    {/* LEFT COLUMN: Premium High-Contrast Typography & CTAs (No image overlap) */}
                    <div className="lg:col-span-6 xl:col-span-7 space-y-6 sm:space-y-7 text-center lg:text-left">

                        {/* Top Slogan with side accent lines */}
                        <div className="flex items-center justify-center lg:justify-start gap-3 md:gap-4 pt-1">
                            <span className="h-[2px] w-8 sm:w-12 bg-gradient-to-r from-transparent via-[#D7A33D] to-[#AA7C11]" />
                            <span className="text-xs sm:text-sm font-black uppercase tracking-[0.24em] text-[#997321] dark:text-[#F5D77F]">
                                {BRAND.tagline}
                            </span>
                            <span className="h-[2px] w-8 sm:w-12 bg-gradient-to-l from-transparent via-[#D7A33D] to-[#AA7C11]" />
                        </div>

                        {/* High-Converting SEO Headline (Razor sharp in both Light and Dark mode) */}
                        <h1 className="text-3xl sm:text-4xl md:text-5xl xl:text-[50px] font-extrabold text-foreground leading-[1.18] tracking-tight">
                            Ihr Umzug mit System &amp; Festpreis-Garantie.{' '}
                            <span className="block mt-1 sm:mt-2 bg-gradient-to-r from-[#AA7C11] via-[#D7A33D] to-[#8C6008] dark:from-[#F5D77F] dark:via-[#D7A33D] dark:to-[#F5D77F] bg-clip-text text-transparent">
                                Präzise geplant – bundesweit umgesetzt.
                            </span>
                        </h1>

                        {/* Persuasive German Subtext */}
                        <p className="text-base sm:text-lg text-[#2D453E] dark:text-[#D4C9B8] max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
                            Stressfrei ins neue Zuhause: Von der strukturierten Planung über die sichere Möbelmontage bis zur besenreinen Übergabe. Alpharaum bietet Ihnen transparente Komplett-Umzüge bundesweit zum garantierten Festpreis.
                        </p>

                        {/* 3 Animated Interactive Service Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                            {/* Service 1: Umzüge */}
                            <Link
                                href="/de/services#umzuege"
                                className="group flex items-center gap-3 bg-[#FBF9F5] dark:bg-[#231D14] p-3 px-3.5 rounded-xl border border-[#EDE8DF] dark:border-[#3D3122] shadow-sm hover:shadow-lg hover:border-[#D7A33D] dark:hover:border-[#F5D77F] transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="w-10 h-10 rounded-lg bg-[#0F3D32]/10 dark:bg-[#D7A33D]/15 text-[#0F3D32] dark:text-[#F5D77F] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#D7A33D]/25 group-hover:text-[#997321] dark:group-hover:text-[#F5D77F] transition-all duration-300">
                                    <Truck className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <div className="text-[10px] uppercase font-extrabold text-[#997321] dark:text-[#D7A33D] tracking-wider leading-none mb-1">Service</div>
                                    <div className="text-sm font-bold text-[#0A241C] dark:text-[#F8F5EE] group-hover:text-[#0F3D32] dark:group-hover:text-[#F5D77F] transition-colors">Umzüge</div>
                                </div>
                            </Link>

                            {/* Service 2: Entrümpelungen */}
                            <Link
                                href="/de/services#entruempelung"
                                className="group flex items-center gap-3 bg-[#FBF9F5] dark:bg-[#231D14] p-3 px-3.5 rounded-xl border border-[#EDE8DF] dark:border-[#3D3122] shadow-sm hover:shadow-lg hover:border-[#D7A33D] dark:hover:border-[#F5D77F] transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="w-10 h-10 rounded-lg bg-[#0F3D32]/10 dark:bg-[#D7A33D]/15 text-[#0F3D32] dark:text-[#F5D77F] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#D7A33D]/25 group-hover:text-[#997321] dark:group-hover:text-[#F5D77F] transition-all duration-300">
                                    <Package className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <div className="text-[10px] uppercase font-extrabold text-[#997321] dark:text-[#D7A33D] tracking-wider leading-none mb-1">Service</div>
                                    <div className="text-sm font-bold text-[#0A241C] dark:text-[#F8F5EE] group-hover:text-[#0F3D32] dark:group-hover:text-[#F5D77F] transition-colors">Entrümpelungen</div>
                                </div>
                            </Link>

                            {/* Service 3: Haushaltsauflösung */}
                            <Link
                                href="/de/services#haushaltsaufloesung"
                                className="group flex items-center gap-3 bg-[#FBF9F5] dark:bg-[#231D14] p-3 px-3.5 rounded-xl border border-[#EDE8DF] dark:border-[#3D3122] shadow-sm hover:shadow-lg hover:border-[#D7A33D] dark:hover:border-[#F5D77F] transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="w-10 h-10 rounded-lg bg-[#0F3D32]/10 dark:bg-[#D7A33D]/15 text-[#0F3D32] dark:text-[#F5D77F] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#D7A33D]/25 group-hover:text-[#997321] dark:group-hover:text-[#F5D77F] transition-all duration-300">
                                    <Home className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <div className="text-[10px] uppercase font-extrabold text-[#997321] dark:text-[#D7A33D] tracking-wider leading-none mb-1">Service</div>
                                    <div className="text-sm font-bold text-[#0A241C] dark:text-[#F8F5EE] group-hover:text-[#0F3D32] dark:group-hover:text-[#F5D77F] transition-colors">Haushaltsauflösung</div>
                                </div>
                            </Link>
                        </div>

                        {/* Metallic 3D Royal Gold CTA Button + Trust Badges */}
                        <div className="pt-2 space-y-4">
                            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
                                <Link
                                    href="/de/angebot"
                                    className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#AA7C11] hover:brightness-105 active:scale-[0.98] text-[#07140E] font-black px-7 sm:px-8 py-3.5 sm:py-4 rounded-full shadow-xl shadow-[#D7A33D]/30 border border-[#F5D77F]/70 text-sm sm:text-base tracking-wide transition-all duration-200"
                                >
                                    <span>Kostenloses Festpreis-Angebot anfordern</span>
                                    <ArrowRight size={19} className="stroke-[2.5] group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>

                            {/* Trust Badges */}
                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-5 text-xs font-semibold text-[#4A6359] dark:text-[#D4C9B8] pt-1">
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-[#997321] dark:text-[#E5B842]" />
                                    100% Festpreis-Garantie
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <ShieldCheck className="w-4 h-4 text-[#0F3D32] dark:text-[#2DD4BF]" />
                                    Voll versichert &amp; lizenziert
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Truck className="w-4 h-4 text-[#997321] dark:text-[#E5B842]" />
                                    Bundesweit im Einsatz
                                </span>
                            </div>
                        </div>

                    </div>

                    {/* RIGHT COLUMN: Continuous Elegant Bouncing Motion Frame (No Zoom, No Overlays, 100% Clean) */}
                    <div className="lg:col-span-6 xl:col-span-5">
                        <motion.div
                            animate={{
                                y: [0, -18, 0, -8, 0]
                            }}
                            transition={{
                                duration: 4.2,
                                repeat: Infinity,
                                repeatType: "loop",
                                ease: [0.25, 0.1, 0.25, 1.0]
                            }}
                            className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-border bg-card transition-colors duration-300"
                        >

                            {/* Full Uncropped High-Resolution Fleet Image with Cache Buster (Zero Zoom, Pure Clean Display) */}
                            <div className="relative w-full aspect-[16/9] sm:aspect-[16/9.2] bg-muted">
                                <Image
                                    src="/brand/alpharaum-fleet-v2.jpg"
                                    alt={`${BRAND.name} Eigener Mercedes-Benz Fuhrpark`}
                                    fill
                                    className="object-contain sm:object-cover object-center"
                                    priority
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                />
                            </div>

                        </motion.div>
                    </div>

                </div>
            </div>

        </section>
    );
}
