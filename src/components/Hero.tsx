'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
    Zap,
    Phone,
    Truck,
    Trash2,
    Wrench,
    CheckCircle2,
    ShieldCheck,
    MapPin,
    Clock,
    FileCheck2,
    Users,
    Globe2,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function Hero() {
    const trustItems = [
        {
            icon: FileCheck2,
            title: 'Festpreis oder ab 69 €/Std.',
            subtitle: 'flexibel & inkl. MwSt.',
        },
        {
            icon: ShieldCheck,
            title: 'Voll versichert',
            subtitle: 'lizenziert & geprüft',
        },
        {
            icon: Users,
            title: 'Erfahrenes Team',
            subtitle: 'geschult & sorgfältig',
        },
        {
            icon: Globe2,
            title: 'Bundesweit',
            subtitle: 'Rhein-Main & Deutschland',
        },
    ];

    return (
        <>
            <section className="relative overflow-hidden pt-8 pb-12 lg:pt-12 lg:pb-16 transition-colors duration-500 bg-background">
                {/* Subtle Luxury Ambient Glow */}
                <div className="absolute top-0 right-0 w-[520px] h-[520px] bg-emerald/6 dark:bg-emerald/10 rounded-full blur-3xl pointer-events-none -z-10" />
                <div className="absolute bottom-0 left-10 w-80 h-80 bg-gold/10 dark:bg-gold/5 rounded-full blur-3xl pointer-events-none -z-10" />

                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        {/* LEFT COLUMN */}
                        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                            {/* Brand Slogan */}
                            <div className="flex items-center justify-center lg:justify-start gap-3">
                                <span className="h-[2px] w-9 bg-gradient-to-r from-[#D4AF37] to-[#AA7C11]" />
                                <span className="text-xs sm:text-[13px] font-black uppercase tracking-[0.22em] text-[#8E6A1C] dark:text-[#F5D77F]">
                                    {BRAND.tagline}
                                </span>
                            </div>

                            {/* Main Headline (Balanced 2 Lines on Desktop) */}
                            <h1 className="text-[28px] sm:text-4xl lg:text-[30px] xl:text-[37px] 2xl:text-[42px] font-black text-foreground leading-[1.12] tracking-tight">
                                Umzug mit System,
                                <br className="hidden sm:inline" />{' '}
                                <span className="lg:whitespace-nowrap">Klarheit &amp; Festpreis-Garantie.</span>
                            </h1>

                            <p className="text-xl sm:text-2xl font-extrabold text-[#B08318] dark:text-[#E5B842] leading-snug -mt-2">
                                Präzise geplant – bundesweit umgesetzt.
                            </p>

                            {/* Subtext */}
                            <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                Stressfrei ins neue Zuhause: Von der strukturierten Planung über die sichere Möbelmontage bis zur besenreinen Übergabe. Alpharaum bietet Ihnen transparente Komplett-Umzüge bundesweit zum garantierten Festpreis.
                            </p>

                            {/* 3 Interactive Quick Service Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                                {[
                                    { href: '/de/services#umzuege', icon: Truck, label: 'Umzüge' },
                                    { href: '/de/services#entruempelung', icon: Trash2, label: 'Entrümpelungen' },
                                    { href: '/de/services#hausmeisterservice', icon: Wrench, label: 'Hausmeisterservice' },
                                ].map((item) => (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        className="group flex items-center gap-3 bg-card dark:bg-[#13221C] p-3.5 rounded-2xl border border-border dark:border-[#233B31] shadow-xs hover:shadow-md hover:border-gold transition-all duration-200 hover:-translate-y-0.5"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-[#0F3D32]/10 dark:bg-emerald/15 text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-gold/20 group-hover:text-[#8A6314] dark:group-hover:text-gold transition-all">
                                            <item.icon className="w-5 h-5" />
                                        </div>
                                        <div className="text-left min-w-0">
                                            <div className="text-[10px] uppercase font-extrabold text-muted-foreground tracking-wider leading-none mb-1">
                                                Service
                                            </div>
                                            <div className="text-sm font-bold text-foreground truncate group-hover:text-emerald dark:group-hover:text-gold transition-colors">
                                                {item.label}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Prominent Full-Width Interactive Pricing Bar (Instant Visibility Above the Fold) */}
                            <a
                                href="#angebot-anfragen"
                                onClick={(e) => {
                                    const target = document.getElementById('angebot-anfragen');
                                    if (target) {
                                        e.preventDefault();
                                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    }
                                }}
                                className="group w-full flex flex-col sm:flex-row items-center justify-between gap-3 bg-white hover:bg-[#FAF8F5] border-2 border-[#0F3D32]/25 hover:border-[#D4AF37] px-4 sm:px-5 py-3.5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                            >
                                <div className="flex items-center gap-3 text-left">
                                    <span className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 text-[#9A7214] flex items-center justify-center shrink-0">
                                        <Zap className="w-4 h-4 fill-current" />
                                    </span>
                                    <div className="text-sm sm:text-[15px] leading-snug">
                                        <span className="font-extrabold text-emerald">Ihre Wahl: </span>
                                        <span className="font-bold text-foreground">
                                            Ab <strong className="text-emerald font-black">69 €/Std.</strong> (LKW + Fahrer) oder{' '}
                                            <strong className="text-emerald font-black">Festpreis</strong>
                                        </span>
                                    </div>
                                </div>
                                <span className="inline-flex items-center justify-center bg-[#0F3D32] group-hover:bg-[#165345] text-white font-extrabold text-xs sm:text-[13px] px-4 py-2 rounded-xl whitespace-nowrap shadow-xs transition-all group-hover:translate-x-0.5 shrink-0">
                                    Preise ansehen →
                                </span>
                            </a>

                            {/* Dual Primary + Phone CTA */}
                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                                <Link
                                    href="/de/angebot"
                                    className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-[#E5B842] via-[#D4AF37] to-[#C29320] hover:brightness-105 active:scale-[0.98] text-[#08110D] font-black px-7 py-3.5 rounded-full shadow-lg shadow-[#D4AF37]/30 border border-[#F5D77F]/70 text-sm sm:text-base transition-all duration-200"
                                >
                                    <Zap className="w-4 h-4 fill-current" />
                                    <span>Kostenloses Festpreis-Angebot</span>
                                </Link>

                                <a
                                    href={BRAND.phoneHref}
                                    className="inline-flex items-center gap-2.5 bg-card dark:bg-[#13221C] hover:bg-navy-surface dark:hover:bg-[#1A2E26] text-foreground font-extrabold px-6 py-3.5 rounded-full border border-border dark:border-[#233B31] hover:border-gold shadow-xs text-sm sm:text-base transition-all duration-200"
                                >
                                    <Phone className="w-4 h-4 text-emerald dark:text-gold" />
                                    <span>0178 2722300</span>
                                </a>
                            </div>

                            {/* 3 Trust Checks */}
                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-muted-foreground pt-1">
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald dark:text-[#34D399]" />
                                    100% Festpreis-Garantie
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald dark:text-[#34D399]" />
                                    Voll versichert &amp; lizenziert
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald dark:text-[#34D399]" />
                                    Bundesweit im Einsatz
                                </span>
                            </div>

                            {/* Bottom Info Row */}
                            <div className="pt-4 border-t border-border/80 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                                    Mainz-Kastel · Rhein-Main
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                                    Mo–Sa 08:00–20:00 Uhr
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                                    Besichtigung kostenlos
                                </span>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Alpharaum Fleet Showcase Frame with Integrated Trust Strip */}
                        <div className="lg:col-span-6">
                            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-border dark:border-[#233B31] bg-card dark:bg-[#13221C]">
                                {/* Top-Left Floating Service Area Badge (cleanly above rear van roof) */}
                                <div className="relative">
                                    <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 bg-white/95 dark:bg-[#13221C]/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-lg border border-border/80 dark:border-[#233B31]">
                                        <div className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                                            Einsatzgebiet
                                        </div>
                                        <div className="mt-0.5 flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-foreground">
                                            <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                                            Rhein-Main &amp; bundesweit
                                        </div>
                                    </div>

                                    {/* Uncropped Full-Width Alpharaum Fleet Photo */}
                                    <Image
                                        src="/brand/alpharaum-fleet-hero-v11.jpg"
                                        alt="Alpharaum Umzug Fuhrpark – MAN LKW und Transporter mit Festpreis-Garantie"
                                        width={1376}
                                        height={768}
                                        className="w-full h-auto block"
                                        priority
                                        unoptimized
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                    />
                                </div>

                                {/* Integrated Guarantee Bar Below Photo (never obscures truck text or wheels) */}
                                <div className="bg-white dark:bg-[#13221C] p-4 sm:p-5 border-t border-border/80 dark:border-[#233B31] flex items-center gap-3.5">
                                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#0F3D32] text-[#F5D77F] flex items-center justify-center shrink-0 shadow-sm">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                    <div className="text-left min-w-0">
                                        <div className="text-sm sm:text-base font-extrabold text-foreground leading-tight">
                                            Festpreis. Schriftlich. Verbindlich.
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-0.5">
                                            Keine Nachträge, keine Überraschungen am Umzugstag.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Full-Width 4-Column Trust Bar */}
            <section aria-label="Unsere Qualitätsgarantien" className="bg-card dark:bg-[#0F1A16] border-y border-border">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                        {trustItems.map((item) => (
                            <div key={item.title} className="flex items-center gap-3.5">
                                <div className="w-11 h-11 rounded-2xl bg-[#0F3D32]/10 dark:bg-[#1A2E26] border border-[#0F3D32]/15 dark:border-[#233B31] text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0">
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm sm:text-base font-extrabold text-foreground leading-tight">
                                        {item.title}
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-0.5">
                                        {item.subtitle}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
