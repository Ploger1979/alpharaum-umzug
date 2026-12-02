'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    FileCheck2,
    Users,
    ShieldCheck,
    Calendar,
    Phone,
    Check,
    Star,
    Building2,
    MapPin,
    Package,
    Home,
    Headphones,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

const STANDARD_FEATURES = [
    {
        icon: FileCheck2,
        title: 'Festpreis nach Besichtigung',
        desc: 'Ein Preis, schriftlich fixiert – ohne Nachträge für Treppen, Etagen oder Wege.',
    },
    {
        icon: Users,
        title: 'Eigenes, geschultes Team',
        desc: 'Keine anonymen Subunternehmer. Dieselben Leute von der Besichtigung bis zum letzten Karton.',
    },
    {
        icon: ShieldCheck,
        title: 'Voll versichert & lizenziert',
        desc: 'Jeder Transport ist rundum abgesichert. Sollte doch etwas passieren, klären wir es fair und ohne Diskussion.',
    },
] as const;

const WHY_RULES = [
    {
        num: '01',
        title: 'Erst besichtigen, dann rechnen',
        desc: 'Wir sehen uns die Wohnung an, zählen Etagen, Wege und Möbelstücke. Danach bekommen Sie einen Preis, der auch am Umzugstag noch stimmt.',
        highlight: 'Besichtigung kostenlos · Angebot in 24 h',
        icon: FileCheck2,
    },
    {
        num: '02',
        title: 'Verpacken statt riskieren',
        desc: 'Hochwertige Möbeldecken, Luftpolsterfolie, Kantenschutz und stabile Kartons gehören bei uns zum Standard – nicht zum teuren Extra.',
        highlight: 'Rundumschutz für empfindliche Möbel & Glas',
        icon: Package,
    },
    {
        num: '03',
        title: 'Ihre Wohnung bleibt Ihre Wohnung',
        desc: 'Wir schützen Böden, Türrahmen und Treppenhäuser vor dem ersten Handgriff und hinterlassen alte sowie neue Räume sauber und ordentlich.',
        highlight: 'Saubere & besenreine Übergabe',
        icon: Home,
    },
    {
        num: '04',
        title: 'Ein Anruf, ein Ansprechpartner',
        desc: 'Von der ersten Anfrage über die Terminplanung bis zur Schlüsselübergabe sprechen Sie direkt mit unserem Team – ohne Callcenter.',
        highlight: 'Persönliche Betreuung durch den Inhaber',
        icon: Headphones,
    },
] as const;

const THREE_PILLARS = [
    {
        stepLabel: 'SCHRITT EINS',
        num: '01',
        title: 'Besichtigung & Festpreis',
        image: '/brand/step-besichtigung.jpg',
        desc: 'Wir kommen vorbei, messen Volumen und Zugangswege und rechnen den Aufwand ehrlich durch. Sie erhalten ein Angebot mit allen Positionen – inklusive Entsorgung und Material.',
        bullets: [
            'Kostenlos & unverbindlich',
            'Termin innerhalb von 48 h',
            'Angebot schriftlich per E-Mail',
        ],
    },
    {
        stepLabel: 'SCHRITT ZWEI',
        num: '02',
        title: 'Verpackung & Demontage',
        image: '/brand/service-packservice.jpg',
        desc: 'Am Vortag oder morgens packen wir Geschirr, Bilder und Technik, demontieren Schränke und Küche und beschriften jeden Karton nach Zielraum.',
        bullets: [
            'Material inklusive',
            'Raumweise Beschriftung',
            'Küche & Schrankwände',
        ],
    },
    {
        stepLabel: 'SCHRITT DREI',
        num: '03',
        title: 'Transport & Übergabe',
        image: '/brand/alpharaum-fleet-lineup.jpg',
        desc: 'Am Umzugstag tragen, sichern und fahren wir mit eigenem Fuhrpark – und bauen am Zielort alles wieder auf, bis Bett und Schränke stehen.',
        bullets: [
            'Halteverbotszone organisiert',
            'Aufbau inklusive',
            'Übergabe besenrein',
        ],
    },
] as const;

function getUpcomingSlots() {
    const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    const templates = [
        { time: '08:00 – 10:00', city: 'Mainz-Kastel', status: 'letzter Platz', urgent: true },
        { time: '11:00 – 13:00', city: 'Wiesbaden', status: 'frei', urgent: false },
        { time: '09:00 – 11:00', city: 'Frankfurt', status: 'frei', urgent: false },
        { time: '14:00 – 16:00', city: 'Mainz-Altstadt', status: 'frei', urgent: false },
    ];

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const pastDays = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
    const kw = Math.ceil((pastDays + startOfYear.getDay() + 1) / 7);

    const slots: Array<{ label: string; time: string; city: string; status: string; urgent: boolean }> = [];
    const cursor = new Date(now);
    cursor.setDate(cursor.getDate() + 1);

    while (slots.length < 4) {
        if (cursor.getDay() !== 0) {
            const tpl = templates[slots.length];
            const dd = String(cursor.getDate()).padStart(2, '0');
            const mm = String(cursor.getMonth() + 1).padStart(2, '0');
            slots.push({
                label: `${dayNames[cursor.getDay()]} · ${dd}.${mm}.`,
                ...tpl,
            });
        }
        cursor.setDate(cursor.getDate() + 1);
    }

    return { kw, slots };
}

export default function HomeStandardAndWhy() {
    const [activeRule, setActiveRule] = useState(0);
    const { kw, slots } = useMemo(() => getUpcomingSlots(), []);

    return (
        <>
            {/* SECTION A: DER ALPHARAUM-STANDARD (Dark Royal Emerald Band) */}
            <section className="py-20 lg:py-24 bg-[#07261C] dark:bg-[#081712] text-[#F5F8F6] border-y border-[#D4AF37]/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                        {/* Left Copy */}
                        <div className="lg:col-span-6 space-y-6">
                            <div className="flex items-center gap-3">
                                <span className="h-[2px] w-8 bg-[#E5B842]" />
                                <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#E5B842]">
                                    Der Alpharaum-Standard
                                </span>
                            </div>

                            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-black leading-[1.1] tracking-tight text-white">
                                Ein Umzug ist Vertrauenssache.
                            </h2>

                            <p className="text-base text-[#B6CBC1] leading-relaxed max-w-xl">
                                Fremde Menschen tragen Ihr Hab und Gut durch fremde Treppenhäuser. Genau deshalb arbeiten wir mit festen Teams, klaren Absprachen und einer Versicherung, die den Namen verdient.
                            </p>

                            <div className="space-y-4 pt-2">
                                {STANDARD_FEATURES.map((f) => (
                                    <div key={f.title} className="flex items-start gap-4">
                                        <div className="w-11 h-11 rounded-xl bg-white/8 border border-white/12 text-[#E5B842] flex items-center justify-center shrink-0 mt-0.5">
                                            <f.icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-extrabold text-white">{f.title}</h3>
                                            <p className="text-sm text-[#A1B8AD] leading-relaxed mt-0.5">{f.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 pt-3">
                                <Link
                                    href="/de/angebot"
                                    className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#E5B842] via-[#D4AF37] to-[#C29320] hover:brightness-105 text-[#08110D] font-black px-6 py-3.5 rounded-xl shadow-lg shadow-black/25 text-sm sm:text-base transition-all"
                                >
                                    <Calendar className="w-4 h-4" />
                                    <span>Besichtigung vereinbaren</span>
                                </Link>
                                <a
                                    href={BRAND.phoneHref}
                                    className="inline-flex items-center gap-2 text-white hover:text-[#F5D77F] font-bold text-sm sm:text-base px-3 py-2 transition-colors"
                                >
                                    <Phone className="w-4 h-4 text-[#E5B842]" />
                                    <span>0178 2722300</span>
                                </a>
                            </div>
                        </div>

                        {/* Right Branded Team Photo + Dynamic Appointment Card */}
                        <div className="lg:col-span-6">
                            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-white/15 bg-[#0F2C22]">
                                <div className="relative aspect-[4/3.4] w-full">
                                    <Image
                                        src="/brand/standard-team-alpharaum.jpg"
                                        alt="Alpharaum Umzug Team mit Firmenkleidung"
                                        fill
                                        unoptimized
                                        className="object-cover object-top"
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#07261C]/75 via-transparent to-transparent" />
                                </div>

                                {/* Dynamic Floating Appointment Card */}
                                <div className="relative sm:absolute sm:bottom-4 sm:inset-x-4 bg-white dark:bg-[#13221C] text-foreground rounded-b-[2rem] sm:rounded-2xl p-4 sm:p-5 shadow-2xl border-t sm:border border-border dark:border-[#233B31]">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
                                            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                                            Freie Besichtigungstermine
                                        </span>
                                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#0F3D32]/10 dark:bg-emerald/20 text-[#0F3D32] dark:text-[#34D399]">
                                            KW {kw}
                                        </span>
                                    </div>

                                    <div className="divide-y divide-border/70">
                                        {slots.map((slot) => (
                                            <Link
                                                key={slot.label + slot.city}
                                                href="/de/angebot"
                                                className="py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm hover:bg-muted/60 dark:hover:bg-[#1A2E26] px-2 -mx-2 rounded-lg transition-colors"
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                                    <span className="font-extrabold text-foreground whitespace-nowrap">
                                                        {slot.label}
                                                    </span>
                                                    <span className="text-muted-foreground truncate hidden xs:inline">
                                                        {slot.time}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <span className="text-xs text-muted-foreground font-medium">
                                                        {slot.city}
                                                    </span>
                                                    <span
                                                        className={
                                                            slot.urgent
                                                                ? 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-gold/20 text-[#92400E] dark:text-[#F5D77F]'
                                                                : 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-muted dark:bg-[#1A2E26] text-foreground/80'
                                                        }
                                                    >
                                                        {slot.status}
                                                    </span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION B: WARUM ALPHARAUM (Interactive 4-Rule Accordion) */}
            <section className="py-20 lg:py-24 bg-background transition-colors duration-300">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                        {/* Left Summary + Preview Review Quote */}
                        <div className="lg:col-span-5 space-y-6">
                            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                                Warum Alpharaum
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-foreground leading-[1.12] tracking-tight">
                                Was guten Umzugsservice tatsächlich ausmacht.
                            </h2>
                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                Wir begleiten Haushalte und Betriebe in Mainz, Wiesbaden und Frankfurt. Aus tausenden Kartons sind vier Regeln geworden, an die sich jedes Team bei uns hält.
                            </p>

                            {/* Review Quote Card (kept for owner preview approval) */}
                            <div className="bg-card dark:bg-[#13221C] rounded-2xl p-6 border border-border dark:border-[#233B31] shadow-xs space-y-3.5">
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-0.5 text-[#E5B842]">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className="w-4 h-4 fill-current" />
                                        ))}
                                    </div>
                                    <span className="font-black text-sm text-foreground">4,9</span>
                                    <span className="text-xs text-muted-foreground">198 Bewertungen</span>
                                </div>
                                <p className="text-sm text-muted-foreground italic leading-relaxed">
                                    „Pünktlich, freundlich, Preis wie besprochen. Genau so stellt man sich einen Umzug vor, wenn man vorher drei andere Angebote hatte.“
                                </p>
                                <div className="flex items-center gap-2.5 pt-1">
                                    <span className="w-8 h-8 rounded-full bg-[#0F3D32] text-[#F5D77F] font-bold text-xs flex items-center justify-center">
                                        SK
                                    </span>
                                    <span className="text-xs font-bold text-foreground">
                                        Sandra K. <span className="font-normal text-muted-foreground">· Wiesbaden</span>
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                    <Building2 className="w-4 h-4 text-emerald dark:text-gold" />
                                    Eingetragener Fachbetrieb
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-emerald dark:text-gold" />
                                    Sitz in Mainz-Kastel
                                </span>
                            </div>
                        </div>

                        {/* Right Interactive 4-Rule Accordion */}
                        <div className="lg:col-span-7 space-y-3">
                            {WHY_RULES.map((rule, idx) => {
                                const isOpen = activeRule === idx;
                                const Icon = rule.icon;
                                return (
                                    <button
                                        key={rule.num}
                                        type="button"
                                        onClick={() => setActiveRule(idx)}
                                        aria-expanded={isOpen}
                                        className={`w-full text-left rounded-2xl border transition-all duration-200 p-5 sm:p-6 ${
                                            isOpen
                                                ? 'bg-card dark:bg-[#13221C] border-border dark:border-[#233B31] border-l-4 border-l-[#0F3D32] dark:border-l-[#E5B842] shadow-md'
                                                : 'bg-card/60 dark:bg-[#13221C]/50 border-border/80 dark:border-[#233B31]/80 hover:bg-card dark:hover:bg-[#13221C]'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-4 min-w-0">
                                                <span
                                                    className={`text-sm font-black mt-0.5 ${
                                                        isOpen ? 'text-emerald dark:text-gold' : 'text-muted-foreground'
                                                    }`}
                                                >
                                                    {rule.num}
                                                </span>
                                                <div className="min-w-0">
                                                    <h3 className="text-base sm:text-lg font-extrabold text-foreground">
                                                        {rule.title}
                                                    </h3>
                                                    {isOpen && (
                                                        <div className="mt-2.5 space-y-2.5">
                                                            <p className="text-sm text-muted-foreground leading-relaxed">
                                                                {rule.desc}
                                                            </p>
                                                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald dark:text-[#34D399]">
                                                                <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                                                <span>{rule.highlight}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                                    isOpen
                                                        ? 'bg-[#0F3D32] dark:bg-[#E5B842] text-white dark:text-[#08110D]'
                                                        : 'bg-muted dark:bg-[#1A2E26] text-muted-foreground'
                                                }`}
                                            >
                                                <Icon className="w-5 h-5" />
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION C: DREI BAUSTEINE (3-Step Editorial Photo Cards) */}
            <section className="py-16 lg:py-24 bg-card/50 dark:bg-[#0E1915] border-y border-border">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="max-w-2xl mb-12">
                        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                            Ihr Komplett-Service
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black text-foreground mt-2 tracking-tight leading-tight">
                            Drei Bausteine, ein reibungsloser Umzug.
                        </h2>
                        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
                            Sie entscheiden, wie viel wir übernehmen. Alles oder nur den Transport – die Abstimmung bleibt in einer Hand.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                        {THREE_PILLARS.map((card) => (
                            <article
                                key={card.num}
                                className="group bg-card dark:bg-[#13221C] rounded-3xl overflow-hidden border border-border dark:border-[#233B31] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
                            >
                                <div className="relative aspect-[16/11] w-full overflow-hidden bg-muted">
                                    <Image
                                        src={card.image}
                                        alt={card.title}
                                        fill
                                        unoptimized
                                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                                    <div className="absolute bottom-4 inset-x-5 text-white">
                                        <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80">
                                            {card.stepLabel}
                                        </div>
                                        <div className="flex items-baseline gap-2 mt-0.5">
                                            <span className="text-xl font-black text-[#F5D77F]">{card.num}</span>
                                            <h3 className="text-lg font-extrabold leading-tight">{card.title}</h3>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 flex-1 flex flex-col">
                                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                                        {card.desc}
                                    </p>
                                    <ul className="space-y-2 mt-auto pt-4 border-t border-border/70">
                                        {card.bullets.map((b) => (
                                            <li key={b} className="flex items-center gap-2 text-xs sm:text-sm font-medium text-foreground/85">
                                                <Check className="w-4 h-4 text-emerald dark:text-[#34D399] shrink-0" strokeWidth={2.5} />
                                                <span>{b}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
