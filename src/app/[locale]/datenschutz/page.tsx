import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { BRAND } from '@/lib/brand';

export default function DatenschutzPage() {
    const t = useTranslations('Legal');

    return (
        <div className="relative min-h-screen font-sans text-foreground selection:bg-gold/30">
            {/* Fixed Fullscreen Background Image */}
            <div className="fixed inset-0 w-full h-full -z-10">
                <Image 
                    src="/datenschutz-hero.png" 
                    alt="Datenschutz Alpharaum" 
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
                        {t('privacyTitle')}
                    </h1>
                    <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-[#D7A33D] to-transparent mx-auto mt-6 rounded-full opacity-90"></div>
                </div>

                <p className="text-muted-foreground mb-10 italic text-center text-sm md:text-base font-medium tracking-wide max-w-2xl mx-auto">
                    {t('contentNotice')}
                </p>

                {/* Glassmorphism Content Box */}
                <div className="bg-white/85 dark:bg-[#25201A]/85 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.6)] border border-white/60 dark:border-[#D7A33D]/25 space-y-10 text-foreground transition-colors duration-300">

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">1. Datenschutz auf einen Blick</h2>
                        <h3 className="text-lg text-foreground/80 mb-2 font-semibold">Allgemeine Hinweise</h3>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.
                        </p>
                    </section>

                    <section className="group">
                        <h3 className="text-lg text-foreground/80 mb-4 font-semibold">Datenerfassung auf dieser Website</h3>
                        <p className="leading-relaxed font-normal text-lg mb-4 text-foreground/90">
                            <strong className="text-foreground font-bold block mb-1">Wer ist verantwortlich für die Datenerfassung auf dieser Website?</strong>
                            Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten können Sie dem Impressum dieser Website entnehmen.
                        </p>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            <strong className="text-foreground font-bold block mb-1">Wie erfassen wir Ihre Daten?</strong>
                            Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. Hierbei kann es sich z. B. um Daten handeln, die Sie in ein Kontaktformular oder Anfrageformular eingeben.
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">2. Hosting</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Wir hosten die Inhalte unserer Website bei folgendem Anbieter:<br />
                            <span className="text-foreground font-semibold">Netlify, Inc.</span><br />
                            44 Montgomery Street, Suite 300, San Francisco, California 94104.
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">3. Allgemeine Hinweise und Pflichtinformationen</h2>
                        <h3 className="text-lg text-foreground/80 mb-2 font-semibold">Datenschutz</h3>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Die Betreiber dieser Seiten nehmen den Schutz Ihrer persönlichen Daten sehr ernst. Wir behandeln Ihre personenbezogenen Daten vertraulich und entsprechend der gesetzlichen Datenschutzvorschriften sowie dieser Datenschutzerklärung.
                        </p>
                    </section>

                    <section className="group">
                        <h3 className="text-lg text-foreground/80 mb-2 font-semibold">Hinweis zur verantwortlichen Stelle</h3>
                        <p className="leading-relaxed font-normal text-lg border-l-4 border-gold pl-4 py-2 mt-4 text-foreground/90 bg-card/40 rounded-r-2xl">
                            Die verantwortliche Stelle für die Datenverarbeitung auf dieser Website ist:<br /><br />
                            <strong className="text-foreground font-bold">Alpharaum</strong><br />
                            Inhaber: Mustapha Benlaaouni<br />
                            Zehnthofstraße 55<br />
                            55252 Mainz-Kastel<br /><br />
                            E-Mail: <span className="text-gold font-semibold">{BRAND.email}</span>
                        </p>
                    </section>

                </div>
            </main>
        </div>
    );
}
