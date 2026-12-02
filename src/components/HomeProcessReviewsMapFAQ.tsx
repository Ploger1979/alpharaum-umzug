'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    Truck,
    Wrench,
    CreditCard,
    Clock,
    Star,
    Send,
    Zap,
    Phone,
    Check,
    MapPin,
    Building2,
    Plus,
    X,
    MessageCircleQuestion,
    ExternalLink,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

const FOUR_STEPS = [
    {
        num: '01',
        title: 'Anfrage senden',
        desc: 'Formular ausfüllen oder anrufen. Wir melden uns innerhalb eines Werktags und klären die wichtigsten Punkte.',
    },
    {
        num: '02',
        title: 'Besichtigung',
        desc: 'Wir sehen uns die Wohnung an, prüfen Zugänge und Volumen – und Sie bekommen einen verbindlichen Festpreis.',
    },
    {
        num: '03',
        title: 'Umzugstag',
        desc: 'Unser Team kommt pünktlich, schützt Böden und Rahmen, lädt, fährt und baut am Zielort wieder auf.',
    },
    {
        num: '04',
        title: 'Übergabe',
        desc: 'Gemeinsame Kontrolle, letzte Handgriffe, besenreine Übergabe. Rechnung erst danach.',
    },
] as const;

const TESTIMONIALS = [
    {
        tag: 'FIRMENUMZUG',
        quote: '„Büroumzug an einem Wochenende, 14 Arbeitsplätze. Montagmorgen lief der Betrieb ohne einen einzigen Ausfall. Kommunikation war die ganze Zeit transparent.“',
        initials: 'TR',
        author: 'Tobias R.',
        location: 'Frankfurt-Sachsenhausen · Rhein-Main',
    },
    {
        tag: 'PRIVATUMZUG',
        quote: '„Pünktlich, freundlich, Preis wie besprochen. Vom Abbau unseres Kleiderschranks bis zur letzten Kiste lief alles ruhig und super organisiert.“',
        initials: 'SK',
        author: 'Sandra K.',
        location: 'Wiesbaden · Rhein-Main',
    },
    {
        tag: 'ENTRÜMPELUNG',
        quote: '„Wohnungsauflösung innerhalb von 48 Stunden besenrein erledigt. Faire Wertanrechnung, sehr respektvoller Umgang und absolut zuverlässig.“',
        initials: 'MH',
        author: 'Markus H.',
        location: 'Mainz-Altstadt · Rhein-Main',
    },
    {
        tag: 'KOMPLETTUMZUG',
        quote: '„Kein einziger Kratzer an den Möbeln, super eingespieltes Team und genau der vereinbarte Festpreis. Klare Weiterempfehlung im Rhein-Main-Gebiet.“',
        initials: 'EM',
        author: 'Elena M.',
        location: 'Darmstadt · Rhein-Main',
    },
] as const;

const CITIES = [
    'Mainz-Altstadt',
    'Mainz-Kastel',
    'Mainz-Kostheim',
    'Mainz-Weisenau',
    'Wiesbaden',
    'Wiesbaden-Biebrich',
    'Frankfurt am Main',
    'Frankfurt-Sachsenhausen',
    'Rüsselsheim',
    'Darmstadt',
    'Offenbach',
    'Hanau',
    'Bingen',
    'Ingelheim',
    'Bad Kreuznach',
    'Limburg',
] as const;

const FAQS = [
    {
        q: 'Bieten Sie auch Kartons an?',
        a: 'Ja, wir liefern hochwertiges Verpackungsmaterial – Umzugskartons in verschiedenen Größen, Bilderkisten, Kleiderboxen sowie Schutzfolie und Decken. Auf Wunsch bringen wir das Material schon vor dem Umzugstag vorbei.',
    },
    {
        q: 'Was kostet eine Besichtigung?',
        a: 'Die Besichtigung vor Ort im Rhein-Main-Gebiet (oder bequem per Video/WhatsApp) ist für Sie zu 100 % kostenlos und unverbindlich. Danach erhalten Sie innerhalb von 24 Stunden Ihr schriftliches Festpreis-Angebot.',
    },
    {
        q: 'Können Sie Möbel demontieren?',
        a: 'Selbstverständlich. Unser geschultes Team bringt das komplette Profi-Werkzeug mit und übernimmt die fachgerechte Demontage und den passgenauen Wiederaufbau von Schränken, Betten und Küchen.',
    },
    {
        q: 'Ist meine Einrichtung während des Umzugs versichert?',
        a: 'Ja, Alpharaum Umzug arbeitet voll versichert und lizenziert. Ihre Möbel, Elektrogeräte und persönlichen Gegenstände sind während des gesamten Tragens und Transports abgesichert.',
    },
    {
        q: 'Was passiert mit nicht mehr benötigten Möbeln?',
        a: 'Wir entsorgen nicht mehr benötigte Möbel und Sperrmüll fachgerecht und umweltbewusst. Auf Wunsch stellen wir Ihnen einen Entsorgungsnachweis aus und prüfen bei verwertbaren Stücken eine faire Wertanrechnung.',
    },
    {
        q: 'Wie schnell bekomme ich einen Termin?',
        a: 'Eine Besichtigung organisieren wir in der Regel innerhalb von 48 Stunden. Für dringende Entrümpelungen oder kurzfristige Umzüge bieten wir zudem unseren 72-Stunden-Express-Service – auch samstags.',
    },
] as const;

export default function HomeProcessReviewsMapFAQ() {
    const [activeReview, setActiveReview] = useState(0);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveReview((prev) => (prev + 1) % TESTIMONIALS.length);
        }, 6500);
        return () => clearInterval(timer);
    }, []);

    const currentReview = TESTIMONIALS[activeReview];

    return (
        <>
            {/* SECTION D: SO LÄUFT ES AB (4-Step Connected Timeline) */}
            <section id="ablauf" className="py-20 lg:py-24 bg-background scroll-mt-24">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                        <div>
                            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                                So läuft es ab
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-foreground mt-2 tracking-tight">
                                Vier Schritte bis zum letzten Karton.
                            </h2>
                        </div>
                        <Link
                            href="/de/angebot"
                            className="inline-flex items-center gap-2 self-start sm:self-auto bg-card dark:bg-[#13221C] hover:border-gold text-foreground font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] shadow-xs transition-all"
                        >
                            <ArrowUpRight className="w-4 h-4 text-emerald dark:text-gold" />
                            <span>Ersten Schritt starten</span>
                        </Link>
                    </div>

                    <div className="relative">
                        {/* Connecting horizontal line on lg+ */}
                        <div
                            className="hidden lg:block absolute top-1/2 left-8 right-8 h-[2px] bg-emerald/25 dark:bg-gold/25 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
                            {FOUR_STEPS.map((step) => (
                                <div
                                    key={step.num}
                                    className="relative bg-card dark:bg-[#13221C] rounded-2xl p-6 border border-border dark:border-[#233B31] shadow-xs hover:shadow-lg hover:border-gold/50 transition-all duration-200"
                                >
                                    <span
                                        className="absolute -top-1.5 left-6 w-3 h-3 rounded-full bg-[#0F3D32] dark:bg-[#E5B842] ring-4 ring-background"
                                        aria-hidden="true"
                                    />
                                    <div className="text-3xl font-black text-[#0F3D32] dark:text-[#34D399] tracking-tight mb-3">
                                        {step.num}
                                    </div>
                                    <h3 className="text-base font-extrabold text-foreground mb-2">
                                        {step.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {step.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Fleet & Equipment Info Strip */}
                    <div className="mt-8 bg-card dark:bg-[#13221C] rounded-2xl border border-border dark:border-[#233B31] px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm font-semibold text-foreground/85">
                        <span className="inline-flex items-center gap-2">
                            <Truck className="w-4 h-4 text-emerald dark:text-gold" />
                            3,5 t &amp; 7,5 t Fahrzeuge
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Wrench className="w-4 h-4 text-emerald dark:text-gold" />
                            Werkzeug immer an Bord
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-emerald dark:text-gold" />
                            Kartenzahlung möglich
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Clock className="w-4 h-4 text-emerald dark:text-gold" />
                            Auch samstags im Einsatz
                        </span>
                    </div>
                </div>
            </section>

            {/* SECTION E: KUNDENSTIMMEN (Reviews Carousel) */}
            <section
                id="bewertungen"
                className="py-20 lg:py-24 bg-card/60 dark:bg-[#0E1915] border-y border-border scroll-mt-24"
            >
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        {/* Left Score Summary */}
                        <div className="lg:col-span-5 space-y-5">
                            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                                Kundenstimmen
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
                                Nachbarn, die uns weiterempfehlen.
                            </h2>
                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                Rund zwei Drittel unserer Aufträge kommen über Empfehlungen aus der Region. Das ist der ehrlichste Maßstab, den es gibt.
                            </p>

                            <div className="inline-flex items-center gap-4 bg-card dark:bg-[#13221C] px-5 py-3.5 rounded-2xl border border-border dark:border-[#233B31] shadow-xs">
                                <span className="text-3xl font-black text-foreground">4,9</span>
                                <div>
                                    <div className="flex items-center gap-0.5 text-[#E5B842]">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className="w-4 h-4 fill-current" />
                                        ))}
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-0.5">
                                        198 verifizierte Bewertungen
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Carousel Card */}
                        <div className="lg:col-span-7">
                            <div className="relative bg-card dark:bg-[#13221C] rounded-3xl p-7 sm:p-10 border border-border dark:border-[#233B31] shadow-md min-h-[250px] flex flex-col justify-between">
                                <span
                                    className="absolute top-6 right-8 text-6xl font-serif text-emerald/15 dark:text-gold/15 select-none leading-none"
                                    aria-hidden="true"
                                >
                                    &ldquo;
                                </span>

                                <div>
                                    <span className="inline-block text-[10px] font-black uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#0F3D32]/10 dark:bg-emerald/20 text-[#0F3D32] dark:text-[#34D399] mb-5">
                                        {currentReview.tag}
                                    </span>
                                    <blockquote className="text-lg sm:text-xl font-bold text-foreground leading-relaxed">
                                        {currentReview.quote}
                                    </blockquote>
                                </div>

                                <div className="mt-8 pt-5 border-t border-border/70 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <span className="w-10 h-10 rounded-full bg-[#0F3D32] text-[#F5D77F] font-extrabold text-xs flex items-center justify-center shrink-0">
                                            {currentReview.initials}
                                        </span>
                                        <div>
                                            <div className="text-sm font-extrabold text-foreground">
                                                {currentReview.author}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {currentReview.location}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2" role="tablist" aria-label="Kundenbewertungen">
                                        {TESTIMONIALS.map((t, idx) => (
                                            <button
                                                key={t.author}
                                                type="button"
                                                role="tab"
                                                aria-selected={idx === activeReview}
                                                aria-label={`Bewertung von ${t.author}`}
                                                onClick={() => setActiveReview(idx)}
                                                className={`h-2 rounded-full transition-all duration-300 ${
                                                    idx === activeReview
                                                        ? 'w-7 bg-[#0F3D32] dark:bg-[#E5B842]'
                                                        : 'w-2 bg-border hover:bg-muted-foreground'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION F: 24h ANGEBOT + 72h EXPRESS-ENTRÜMPELUNG DUAL CARDS */}
            <section className="py-16 lg:py-20 bg-background">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left Card: 24h Festpreis */}
                        <div className="bg-card dark:bg-[#13221C] rounded-3xl p-7 sm:p-9 border border-border dark:border-[#233B31] shadow-sm flex flex-col justify-between">
                            <div>
                                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                                    Schneller Festpreis
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-black text-foreground mt-2 tracking-tight">
                                    Angebot innerhalb von 24 Stunden.
                                </h3>
                                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                                    Schicken Sie uns die Eckdaten – Zimmerzahl, Etage, gewünschter Termin. Wir melden uns am nächsten Werktag mit einem verbindlichen Preis und einem passenden Slot.
                                </p>

                                <div className="grid grid-cols-2 gap-3.5 my-7">
                                    {[
                                        { value: '24 h', label: 'bis zum Angebot' },
                                        { value: '48 h', label: 'bis zum Termin' },
                                        { value: '0 €', label: 'für die Besichtigung' },
                                        { value: '72 h', label: 'Express-Räumung' },
                                    ].map((m) => (
                                        <div
                                            key={m.label}
                                            className="bg-background dark:bg-[#0B1411] rounded-2xl p-4 border border-border/80 dark:border-[#233B31]"
                                        >
                                            <div className="text-xl sm:text-2xl font-black text-foreground">
                                                {m.value}
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-0.5">
                                                {m.label}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <Link
                                    href="/de/angebot"
                                    className="inline-flex items-center gap-2 bg-[#0F3D32] hover:bg-[#165345] dark:bg-[#E5B842] dark:hover:bg-[#F5D77F] text-white dark:text-[#08110D] font-extrabold px-6 py-3.5 rounded-xl shadow-md text-sm transition-all"
                                >
                                    <Send className="w-4 h-4" />
                                    <span>Anfrage ausfüllen</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right Card: 72h Express-Entrümpelung */}
                        <div className="bg-gradient-to-br from-[#07261C] via-[#0B2E22] to-[#081D16] dark:from-[#0E241C] dark:to-[#08130F] text-white rounded-3xl p-7 sm:p-9 border border-[#D4AF37]/25 shadow-xl flex flex-col justify-between relative overflow-hidden">
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#E5B842]/12 rounded-full blur-3xl pointer-events-none" />
                            <div className="relative z-10">
                                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E5B842]">
                                    Wenn es schnell gehen muss
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-black text-white mt-2 tracking-tight">
                                    Express-Entrümpelung in 72 Stunden.
                                </h3>
                                <p className="text-sm text-[#B6CBC1] mt-3 leading-relaxed">
                                    Übergabetermin steht schon? Wir besichtigen kurzfristig, räumen innerhalb von drei Tagen und Sie bekommen die besenreine Übergabe schriftlich bestätigt.
                                </p>

                                <ul className="space-y-3 my-7">
                                    {[
                                        'Wertanrechnung für verwertbare Möbel',
                                        'Entsorgungsnachweis auf Wunsch',
                                        'Auch am Wochenende möglich',
                                    ].map((item) => (
                                        <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-[#F5F8F6]">
                                            <Check className="w-4 h-4 text-[#E5B842] shrink-0" strokeWidth={2.5} />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="relative z-10 flex flex-wrap items-center gap-4">
                                <Link
                                    href="/de/angebot"
                                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#E5B842] via-[#D4AF37] to-[#C29320] hover:brightness-105 text-[#08110D] font-black px-6 py-3.5 rounded-xl shadow-lg text-sm transition-all"
                                >
                                    <Zap className="w-4 h-4 fill-current" />
                                    <span>Express anfragen</span>
                                </Link>
                                <a
                                    href={BRAND.phoneHref}
                                    className="inline-flex items-center gap-2 text-white hover:text-[#F5D77F] font-bold text-sm px-2 py-2 transition-colors"
                                >
                                    <Phone className="w-4 h-4 text-[#E5B842]" />
                                    <span>direkt anrufen</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION G: EINSATZGEBIET (Mainz-Kastel Map & Cities) */}
            <section
                id="einsatzgebiet"
                className="py-20 lg:py-24 bg-card/60 dark:bg-[#0E1915] border-y border-border scroll-mt-24"
            >
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        {/* Left Cities + Location Cards */}
                        <div className="lg:col-span-6 space-y-6">
                            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                                Einsatzgebiet
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
                                Zuhause in Mainz-Kastel. Unterwegs in ganz Deutschland.
                            </h2>
                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                Unser Standort liegt in Mainz-Kastel – dadurch sind wir schnell in Mainz, Wiesbaden und Frankfurt. Regelmäßig fahren wir auch nach Darmstadt, Rüsselsheim, Offenbach und bundesweit.
                            </p>

                            {/* City Pills */}
                            <div className="flex flex-wrap gap-2">
                                {CITIES.map((city) => (
                                    <span
                                        key={city}
                                        className="inline-flex items-center gap-1.5 bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] text-foreground/90 text-xs font-semibold px-3 py-1.5 rounded-full shadow-2xs"
                                    >
                                        <MapPin className="w-3 h-3 text-emerald dark:text-gold shrink-0" />
                                        {city}
                                    </span>
                                ))}
                            </div>

                            {/* 2 Location Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <div className="bg-card dark:bg-[#13221C] rounded-2xl p-5 border border-border dark:border-[#233B31]">
                                    <div className="flex items-center gap-2 text-xs font-extrabold text-foreground mb-1.5">
                                        <Building2 className="w-4 h-4 text-emerald dark:text-gold" />
                                        Standort
                                    </div>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {BRAND.address.street}
                                        <br />
                                        {BRAND.address.postalCode} {BRAND.address.city}
                                    </p>
                                </div>

                                <div className="bg-card dark:bg-[#13221C] rounded-2xl p-5 border border-border dark:border-[#233B31]">
                                    <div className="flex items-center gap-2 text-xs font-extrabold text-foreground mb-1.5">
                                        <Clock className="w-4 h-4 text-emerald dark:text-gold" />
                                        Erreichbar
                                    </div>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        Mo–Sa 08:00–20:00 Uhr
                                        <br />
                                        Notdienst nach Absprache
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Right Embedded Map Card */}
                        <div className="lg:col-span-6">
                            <div className="bg-card dark:bg-[#13221C] rounded-3xl overflow-hidden border border-border dark:border-[#233B31] shadow-lg">
                                <div className="relative h-[340px] sm:h-[390px] w-full bg-muted">
                                    <iframe
                                        title="Standort Alpharaum Umzug – Zehnthofstraße 55, 55252 Mainz-Kastel"
                                        src="https://www.google.com/maps?q=Zehnthofstra%C3%9Fe+55,+55252+Wiesbaden&output=embed"
                                        className="w-full h-full border-0"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    />
                                    <a
                                        href="https://maps.google.com/?q=Zehnthofstra%C3%9Fe+55,+55252+Wiesbaden"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="absolute top-3 right-3 inline-flex items-center gap-1.5 bg-white/95 dark:bg-[#13221C]/95 text-foreground text-xs font-bold px-3 py-2 rounded-xl shadow-md border border-border hover:border-gold transition-colors"
                                    >
                                        <span>In Maps öffnen</span>
                                        <ExternalLink className="w-3.5 h-3.5 text-emerald dark:text-gold" />
                                    </a>
                                </div>

                                <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <Truck className="w-4 h-4 text-emerald dark:text-gold" />
                                        Anfahrt im Rhein-Main-Gebiet inklusive
                                    </span>
                                    <a
                                        href={BRAND.phoneHref}
                                        className="inline-flex items-center gap-1.5 font-extrabold text-emerald dark:text-gold hover:underline"
                                    >
                                        <Phone className="w-3.5 h-3.5" />
                                        0178 2722300
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION H: HÄUFIGE FRAGEN (Interactive FAQ Accordion) */}
            <section id="faq" className="py-20 lg:py-24 bg-background scroll-mt-24">
                <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        {/* Left Title */}
                        <div className="lg:col-span-4 space-y-4">
                            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                                Häufige Fragen
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
                                Was Kunden vorher wissen wollen.
                            </h2>
                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                Ihre Frage ist nicht dabei? Rufen Sie an – wir antworten ehrlich, auch wenn wir Ihnen von einem Termin abraten würden.
                            </p>
                            <div className="pt-2">
                                <Link
                                    href="/de/kontakt"
                                    className="inline-flex items-center gap-2 bg-card dark:bg-[#13221C] hover:border-gold text-foreground font-bold text-sm px-5 py-2.5 rounded-xl border border-border dark:border-[#233B31] shadow-xs transition-all"
                                >
                                    <MessageCircleQuestion className="w-4 h-4 text-emerald dark:text-gold" />
                                    <span>Frage stellen</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right 6 Expandable FAQs */}
                        <div className="lg:col-span-8 bg-card dark:bg-[#13221C] rounded-3xl border border-border dark:border-[#233B31] divide-y divide-border/80 dark:divide-[#233B31] shadow-xs overflow-hidden">
                            {FAQS.map((item, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div key={item.q}>
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                                            aria-expanded={isOpen}
                                            className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-muted/40 dark:hover:bg-[#1A2E26]/60 transition-colors"
                                        >
                                            <span className="text-sm sm:text-base font-extrabold text-foreground">
                                                {item.q}
                                            </span>
                                            <span
                                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                                    isOpen
                                                        ? 'bg-[#0F3D32] dark:bg-[#E5B842] text-white dark:text-[#08110D]'
                                                        : 'bg-muted dark:bg-[#1A2E26] text-muted-foreground'
                                                }`}
                                            >
                                                {isOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                                                {item.a}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
