import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { BRAND } from '@/lib/brand';

export default function ImpressumPage() {
    const t = useTranslations('Legal');

    return (
        <div className="relative min-h-screen font-sans text-foreground selection:bg-gold/30">
            {/* Fixed Fullscreen Background Image */}
            <div className="fixed inset-0 w-full h-full -z-10">
                <Image 
                    src="/impressum-hero.png" 
                    alt="Impressum Alpharaum" 
                    fill 
                    className="object-cover object-center scale-105"
                    quality={100}
                    priority
                />
                {/* Theme-Adaptive Overlay */}
                <div className="absolute inset-0 bg-[#FAF8F5]/92 dark:bg-[#1E1914]/92 backdrop-blur-md transition-colors duration-300"></div>
            </div>

            {/* Scrollable Content Area */}
            <main className="relative z-10 container mx-auto px-4 max-w-4xl py-24 md:py-32">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl uppercase tracking-wider font-black text-foreground drop-shadow-sm">
                        {t('imprintTitle')}
                    </h1>
                    <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-[#D7A33D] to-transparent mx-auto mt-6 rounded-full opacity-90"></div>
                </div>

                <p className="text-muted-foreground mb-10 italic text-center text-sm md:text-base font-medium tracking-wide max-w-2xl mx-auto">
                    {t('contentNotice')}
                </p>

                {/* Glassmorphism Content Box */}
                <div className="bg-white/85 dark:bg-[#25201A]/85 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.6)] border border-white/60 dark:border-[#D7A33D]/25 space-y-10 text-foreground transition-colors duration-300">

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Angaben gemäß § 5 TMG</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            <strong className="text-foreground font-bold">Alpharaum</strong><br />
                            Inhaber: Mustapha Benlaaouni<br />
                            Zehnthofstraße 55<br />
                            55252 Mainz-Kastel
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Kontakt</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Telefon: {BRAND.phoneDisplay}<br />
                            E-Mail: {BRAND.email}
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Aufsichtsbehörde</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Gewerbeamt der Landeshauptstadt Wiesbaden
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Angemeldete Tätigkeit</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Umzüge und Transporte bis 3,5 t zulässigem Gesamtgewicht; Entrümpelungen
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Steuernummer</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            <span className="text-foreground font-semibold">040 805 34168</span>
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Mustapha Benlaaouni<br />
                            Zehnthofstraße 55<br />
                            55252 Mainz-Kastel
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-3 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">Streitschlichtung</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:
                            <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="ml-2 text-gold hover:text-gold-hover hover:underline font-semibold transition-colors">https://ec.europa.eu/consumers/odr</a>.<br />
                            Unsere E-Mail-Adresse finden Sie oben im Impressum.
                        </p>
                        <p className="leading-relaxed font-normal text-base mt-4 text-muted-foreground">
                            Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
                        </p>
                    </section>

                </div>
            </main>
        </div>
    );
}
