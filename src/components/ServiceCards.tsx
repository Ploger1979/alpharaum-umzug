'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';

interface ServiceCardsProps {
    showHeading?: boolean;
}

const SERVICES = [
    {
        id: 'umzuege',
        badge: 'FESTPREIS',
        category: 'UMZUG',
        title: 'Privatumzug',
        desc: 'Komplettservice für Ihren Wohnungswechsel. Von der Planung über das Tragen und Sichern bis zur Montage am neuen Zuhause.',
        image: '/brand/hero-team-alpharaum.jpg',
        bullets: [
            'Halteverbotszone auf Wunsch',
            'Möbeldecken & Schutzfolie',
            'Ein- und Auspackservice',
        ],
    },
    {
        id: 'firmenumzug',
        badge: 'OHNE AUSFALL',
        category: 'GEWERBE',
        title: 'Firmenumzug',
        desc: 'Effiziente Büroumzüge mit minimaler Ausfallzeit für Ihr Geschäft – auch am Wochenende oder in mehreren Etappen.',
        image: '/brand/service-firmenumzug.jpg',
        bullets: [
            'IT- & Aktenlogistik',
            'Wochenendtermine',
            'Fester Ansprechpartner',
        ],
    },
    {
        id: 'entruempelung',
        badge: 'BESENREIN',
        category: 'RÄUMUNG',
        title: 'Entrümpelung',
        desc: 'Wir entrümpeln Wohnungen, Dachböden und mehr – schnell und besenrein. Zum vereinbarten Festpreis, ohne Nachträge.',
        image: '/brand/service-entruempelung.jpg',
        bullets: [
            'Keller & Garage inklusive',
            'Fachgerechte Entsorgung inklusive',
            'Kurzfristige Termine',
        ],
    },
    {
        id: 'moebeltransport',
        badge: 'INKLUSIVE',
        category: 'MONTAGE',
        title: 'Möbeltransport',
        desc: 'Sicherer Transport einzelner Möbelstücke oder ganzer Einrichtungen – inklusive fachgerechter De- und Montage durch unser Team.',
        image: '/brand/service-montage.jpg',
        bullets: [
            'Küchen & Schrankwände',
            'Werkzeug inklusive',
            'Aufbau am Zielort',
        ],
    },
    {
        id: 'packservice',
        badge: 'VOR ORT',
        category: 'MATERIAL',
        title: 'Packservice',
        desc: 'Professionelles Ein- und Auspacken sowie Bereitstellung von Umzugskartons, Bilderkisten und Schutzmaterial.',
        image: '/brand/service-packservice.jpg',
        bullets: [
            'Umzugskartons in 3 Größen',
            'Bilderkisten & Kleiderboxen',
            'Material vorab geliefert',
        ],
    },
    {
        id: 'hausmeisterservice',
        badge: 'ZUVERLÄSSIG',
        category: 'OBJEKTPFLEGE',
        title: 'Hausmeisterservice',
        desc: 'Zuverlässige Rundum-Betreuung für Wohn- und Gewerbeobjekte im Rhein-Main-Gebiet – sauber, pünktlich und aus einer Hand.',
        image: '/brand/service-hausmeisterservice.jpg',
        bullets: [
            'Objekt- & Grundstückspflege',
            'Kleinreparaturen & Wartung',
            'Regelmäßige Kontrolle vor Ort',
        ],
    },
] as const;

export default function ServiceCards({ showHeading = true }: ServiceCardsProps) {
    return (
        <section id="services" className="py-16 lg:py-24 transition-colors duration-300 bg-background">
            <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                {showHeading && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12 lg:mb-14">
                        <div className="lg:col-span-7">
                            <span className="text-xs font-extrabold tracking-[0.2em] uppercase text-emerald">
                                Unsere Services
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-foreground mt-2 tracking-tight">
                                Wir packen das an.
                            </h2>
                        </div>
                        <div className="lg:col-span-5">
                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                Egal ob Single-Appartement, Großbüro oder Objektbetreuung – wir bieten maßgeschneiderte Lösungen für jeden Bedarf. Ein Ansprechpartner, ein Termin, klare Konditionen.
                            </p>
                        </div>
                    </div>
                )}

                {/* Balanced 6-Card Grid (3 x 2 on Desktop, 2 x 3 on Tablet, 1-col on Mobile) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {SERVICES.map((service) => (
                        <article
                            key={service.id}
                            id={service.id}
                            className="group bg-card rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border border-border hover:border-gold/60 flex flex-col"
                        >
                            {/* Top Visual Image */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                                <Image
                                    src={service.image}
                                    alt={`${service.title} – Alpharaum Umzug`}
                                    fill
                                    unoptimized
                                    className={`object-cover ${
                                        service.id === 'moebeltransport' || service.id === 'hausmeisterservice'
                                            ? 'object-top'
                                            : 'object-center'
                                    } group-hover:scale-105 transition-transform duration-500`}
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                />
                                <span className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md text-foreground text-[10px] font-black uppercase tracking-[0.14em] px-3 py-1.5 rounded-full shadow-sm border border-border/60">
                                    {service.badge}
                                </span>
                            </div>

                            {/* Body */}
                            <div className="p-6 sm:p-7 flex-1 flex flex-col">
                                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                                    {service.category}
                                </span>
                                <h3 className="text-xl font-extrabold text-foreground mt-1 mb-2.5">
                                    {service.title}
                                </h3>
                                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                                    {service.desc}
                                </p>

                                <ul className="space-y-2 mb-6 mt-auto">
                                    {service.bullets.map((b) => (
                                        <li key={b} className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground/85">
                                            <Check className="w-4 h-4 text-emerald shrink-0" strokeWidth={2.5} />
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href="/#angebot-anfragen"
                                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald hover:text-gold transition-colors pt-3 border-t border-border/70"
                                >
                                    <span>Angebot anfordern</span>
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
