import React from 'react';
import Link from 'next/link';
import { Truck, Package, Home } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function ServicesRibbon() {
    return (
        <section
            aria-label="Alpharaum Leistungsüberblick"
            className="relative z-20 -mt-6 md:-mt-8 mb-4 container mx-auto px-4"
        >
            <div className="max-w-4xl mx-auto bg-card/95 dark:bg-[#0D241B]/95 backdrop-blur-md rounded-2xl shadow-xl border border-[#D7A33D]/35 dark:border-[#34D399]/30 p-6 md:p-8 transition-all duration-300">
                {/* Header Slogan with decorative horizontal accent lines */}
                <div className="flex items-center justify-center gap-3 md:gap-6 mb-6">
                    <span className="hidden sm:inline-block h-[2px] w-12 md:w-20 bg-gradient-to-r from-transparent via-[#D7A33D] to-[#D7A33D]" />
                    <h2 className="text-sm md:text-base lg:text-lg font-extrabold uppercase tracking-[0.2em] md:tracking-[0.28em] text-[#0A241C] dark:text-[#F5D77F] text-center">
                        {BRAND.tagline}
                    </h2>
                    <span className="hidden sm:inline-block h-[2px] w-12 md:w-20 bg-gradient-to-l from-transparent via-[#D7A33D] to-[#D7A33D]" />
                </div>

                {/* 3 Core Services with official icons and dividers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-2 items-center justify-center text-center">
                    {/* Service 1: Umzüge */}
                    <Link
                        href="/de/services#umzuege"
                        className="group flex items-center justify-center gap-3 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200"
                    >
                        <div className="w-10 h-10 rounded-xl bg-[#0F3D32]/10 dark:bg-[#10B981]/15 text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Truck className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-base md:text-lg text-[#0A241C] dark:text-[#F1F5F9] group-hover:text-[#D7A33D] transition-colors">
                            Umzüge
                        </span>
                    </Link>

                    {/* Divider 1 */}
                    <div className="hidden sm:flex justify-center items-center pointer-events-none">
                        <span className="h-8 w-[1.5px] bg-[#D7A33D]/40 dark:bg-[#34D399]/30" />
                    </div>

                    {/* Service 2: Entrümpelungen */}
                    <Link
                        href="/de/services#entruempelung"
                        className="group flex items-center justify-center gap-3 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200"
                    >
                        <div className="w-10 h-10 rounded-xl bg-[#0F3D32]/10 dark:bg-[#10B981]/15 text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Package className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-base md:text-lg text-[#0A241C] dark:text-[#F1F5F9] group-hover:text-[#D7A33D] transition-colors">
                            Entrümpelungen
                        </span>
                    </Link>

                    {/* Divider 2 */}
                    <div className="hidden sm:flex justify-center items-center pointer-events-none">
                        <span className="h-8 w-[1.5px] bg-[#D7A33D]/40 dark:bg-[#34D399]/30" />
                    </div>

                    {/* Service 3: Haushaltsauflösungen */}
                    <Link
                        href="/de/services#haushaltsaufloesung"
                        className="group flex items-center justify-center gap-3 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200"
                    >
                        <div className="w-10 h-10 rounded-xl bg-[#0F3D32]/10 dark:bg-[#10B981]/15 text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Home className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-base md:text-lg text-[#0A241C] dark:text-[#F1F5F9] group-hover:text-[#D7A33D] transition-colors">
                            Haushaltsauflösungen
                        </span>
                    </Link>
                </div>
            </div>
        </section>
    );
}

