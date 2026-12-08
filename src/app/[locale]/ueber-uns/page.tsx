import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Clock, TrendingUp, Users } from 'lucide-react';
import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
    title: `Über uns | ${BRAND.name}`,
    description: `Lernen Sie das Team von ${BRAND.name} aus Mainz-Kastel kennen – Privat- & Firmenumzüge, Möbelmontage, Packservice und besenreine Entrümpelungen zum schriftlichen Festpreis.`,
};

export default function UeberUnsPage() {
    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            {/* 1. Hero Section */}
            <section className="relative pt-20 pb-10 lg:pt-24 lg:pb-12 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-50/70 to-background opacity-90"></div>
                    <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200/30 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 right-10 w-96 h-96 bg-gold/15 rounded-full blur-3xl"></div>
                </div>

                <div className="container max-w-[1280px] mx-auto px-4 relative z-10 text-center">
                    <span className="inline-block text-xs font-extrabold uppercase tracking-[0.2em] text-emerald mb-3">
                        Mainz-Kastel · Rhein-Main &amp; bundesweit
                    </span>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4 text-foreground">
                        Über <span className="text-gold">{BRAND.name}</span>
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                        Professionelle Umzüge, Möbelmontage, Packservice und besenreine Entrümpelungen – mit eigenem Team, persönlicher Betreuung und höchster Sorgfalt.
                    </p>
                </div>
            </section>

            {/* 2. Team Showcase Photo + Wer wir sind */}
            <section className="py-12 lg:py-20 bg-card border-y border-border">
                <div className="container max-w-[1200px] mx-auto px-4">
                    {/* Wide Authentic Team Photo */}
                    <div className="mb-12 lg:mb-16">
                        <div className="relative rounded-[2rem] overflow-hidden shadow-xl border border-border bg-muted">
                            <Image
                                src="/brand/team-alpharaum-about.jpg"
                                alt="Das Alpharaum Umzug Team vor unserem Umzugs-LKW in Mainz-Kastel"
                                width={1376}
                                height={768}
                                className="w-full h-auto block"
                                priority
                                unoptimized
                                sizes="(max-width: 1200px) 100vw, 1200px"
                            />
                        </div>
                    </div>

                    {/* Improved Wer wir sind Copy */}
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-3xl md:text-4xl font-extrabold mb-5 text-foreground tracking-tight">
                            Wer wir sind
                        </h2>
                        <div className="w-20 h-1 bg-gold mx-auto mb-8 rounded-full"></div>
                        <div className="space-y-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
                            <p className="text-foreground font-semibold text-lg sm:text-xl">
                                Für uns ist ein Umzug weit mehr als nur der Transport von Möbeln – er ist der Start in einen neuen Lebensabschnitt.
                            </p>
                            <p>
                                Hinter <strong className="text-foreground">{BRAND.name}</strong> steht ein eingespieltes, festes Team aus Mainz-Kastel, das jeden Auftrag mit strukturierter Planung, offener Kommunikation und einem verbindlichen Festpreis umsetzt.
                            </p>
                            <p>
                                Ob Privat- oder Firmenumzug, fachgerechte Möbelmontage, Packservice oder besenreine Entrümpelung: Von der ersten Anfrage über die kostenlose Besichtigung bis zur Schlüsselübergabe haben Sie bei uns einen festen persönlichen Ansprechpartner.
                            </p>
                            <p>
                                Zuverlässigkeit, absolute Termintreue und ein respektvoller, sorgfältiger Umgang mit Ihrem Eigentum sind dabei die Grundlage unserer täglichen Arbeit.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Unsere Werte */}
            <section className="py-20 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-6 text-foreground">Unsere Werte</h2>
                        <div className="w-20 h-1 bg-gold mx-auto rounded-full"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {[
                            { title: 'Zuverlässigkeit', icon: ShieldCheck, desc: 'Wir halten unsere Zusagen und Termine strikt ein.' },
                            { title: 'Sorgfalt', icon: HeartHandshake, desc: 'Ihr Eigentum behandeln wir mit höchster Vorsicht und Respekt.' },
                            { title: 'Transparenz', icon: CheckCircle2, desc: 'Klare Kommunikation und faire, verbindliche Festpreise.' },
                            { title: 'Pünktlichkeit', icon: Clock, desc: 'Zeitgenaue Ausführung für Ihre volle Planungssicherheit.' },
                            { title: 'Erfahrung', icon: TrendingUp, desc: 'Strukturierte Abläufe durch ein eingespieltes Umzugsteam.' },
                            { title: 'Persönlicher Service', icon: Users, desc: 'Individuelle Betreuung von der ersten Anfrage bis zur Übergabe.' }
                        ].map((value, idx) => (
                            <div key={idx} className="bg-card p-8 rounded-2xl shadow-sm border border-border hover:shadow-md transition-shadow">
                                <div className="w-14 h-14 bg-navy-surface rounded-xl flex items-center justify-center mb-6 text-emerald">
                                    <value.icon className="w-7 h-7" />
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-foreground">{value.title}</h3>
                                <p className="text-muted-foreground">{value.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. Warum Kunden uns wählen */}
            <section className="py-20 bg-gradient-to-br from-[#0F3D32] via-[#0D332A] to-[#08221B] text-[#F5F8F6] border-y border-[#D4AF37]/25 relative overflow-hidden">
                {/* Decorative background elements */}
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <svg className="absolute left-0 top-0 h-full w-full text-[#E5B842]" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <polygon fill="currentColor" points="0,100 100,0 100,100" />
                    </svg>
                </div>
                
                <div className="container mx-auto px-4 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#F5F8F6]">Warum Kunden uns wählen</h2>
                        <div className="w-20 h-1 bg-[#E5B842] mx-auto rounded-full"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                        {[
                            'Strukturierte Planung und Durchführung',
                            'Faire und ehrliche Kommunikation',
                            'Sorgfältiger Umgang mit Möbeln',
                            'Flexible und maßgeschneiderte Lösungen',
                            'Persönliche Betreuung durch den Inhaber',
                            'Hohe Sicherheitsstandards und Ladungssicherung'
                        ].map((benefit, idx) => (
                            <div key={idx} className="flex items-center gap-4 bg-white/10 dark:bg-[#13221C]/90 backdrop-blur-sm p-6 rounded-xl border border-[#D4AF37]/25 dark:border-[#233B31] hover:bg-white/15 dark:hover:bg-[#1A2E26] hover:border-[#E5B842]/60 transition-all duration-300">
                                <CheckCircle2 className="w-6 h-6 text-[#E5B842] flex-shrink-0" />
                                <p className="font-medium text-[#F5F8F6]">{benefit}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 6. Unsere Stärken */}
            <section className="py-20 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-6 text-foreground">Unsere Stärken</h2>
                        <div className="w-20 h-1 bg-gold mx-auto rounded-full"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        {[
                            { title: 'Persönliche Beratung', desc: 'Jeder Umzug wird individuell geplant und auf die Bedürfnisse unserer Kunden abgestimmt.' },
                            { title: 'Transparente Preise', desc: 'Klare Angebote ohne versteckte Kosten und mit nachvollziehbarer Preisstruktur.' },
                            { title: 'Zuverlässige Terminplanung', desc: 'Pünktliche Durchführung und strukturierte Organisation für maximale Planungssicherheit.' },
                            { title: 'Professionelle Durchführung', desc: 'Sorgfältiger Umgang mit Möbeln, Kartons und persönlichen Gegenständen.' }
                        ].map((strength, idx) => (
                            <div key={idx} className="bg-card p-8 rounded-2xl shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col items-center text-center">
                                <h3 className="text-xl font-bold mb-4 text-foreground">{strength.title}</h3>
                                <p className="text-muted-foreground leading-relaxed">{strength.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 7. Final CTA */}
            <section className="py-24 bg-card border-t border-border text-center">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">Bereit für Ihren nächsten Umzug?</h2>
                    <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
                        Lassen Sie uns Ihren Umzug professionell planen und zuverlässig durchführen. Fordern Sie jetzt unverbindlich Ihr persönliches Angebot an.
                    </p>
                    <div className="flex flex-col items-center">
                        <Link 
                            href="/de/angebot" 
                            className="inline-flex items-center gap-2 bg-gold hover:bg-gold-hover text-gold-foreground font-bold py-4 px-10 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                        >
                            Kostenloses Angebot anfordern
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <p className="mt-5 text-sm text-muted-foreground font-medium tracking-wide">
                            Unverbindlich • Kostenlos • Schnelle Rückmeldung
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
