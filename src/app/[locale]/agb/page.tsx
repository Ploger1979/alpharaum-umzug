import { useTranslations } from 'next-intl';
import Image from 'next/image';

export default function AgbPage() {
    const t = useTranslations('Legal');

    return (
        <div className="relative min-h-screen font-sans text-foreground selection:bg-gold/30">
            {/* Fixed Fullscreen Background Image */}
            <div className="fixed inset-0 w-full h-full -z-10">
                <Image
                    src="/agb-hero.png"
                    alt="AGB Alpharaum"
                    fill
                    className="object-cover object-center scale-105"
                    quality={100}
                    priority
                />
                {/* Theme-Adaptive Overlay */}
                <div className="absolute inset-0 bg-[#FAF8F5]/92 dark:bg-[#0B1411]/92 backdrop-blur-md transition-colors duration-300"></div>
            </div>

            {/* Scrollable Content Area */}
            <main className="relative z-10 container mx-auto px-4 max-w-4xl py-24 md:py-32">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl uppercase tracking-wider font-black text-foreground drop-shadow-sm">
                        {t('termsTitle')}
                    </h1>
                    <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-[#D7A33D] to-transparent mx-auto mt-6 rounded-full opacity-90"></div>
                </div>

                <p className="text-muted-foreground mb-10 italic text-center text-sm md:text-base font-medium tracking-wide max-w-2xl mx-auto">
                    {t('contentNotice')}
                </p>

                {/* Glassmorphism Content Box */}
                <div className="bg-white/85 dark:bg-[#13221C]/85 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.6)] border border-white/60 dark:border-[#D7A33D]/25 space-y-10 text-foreground transition-colors duration-300">

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">§ 1 Geltungsbereich</h2>
                        <p className="leading-relaxed font-normal text-lg space-y-2 text-foreground/90">
                            <span className="block">(1) Die nachstehenden Geschäftsbedingungen gelten für alle Verträge über Umzugsdienstleistungen und Transporte zwischen <strong className="text-foreground font-bold">Alpharaum</strong> (nachfolgend „Auftragnehmer“) und dem Kunden (nachfolgend „Auftraggeber“).</span>
                            <span className="block">(2) Abweichende Bedingungen des Auftraggebers werden nicht anerkannt, es sei denn, der Auftragnehmer stimmt ihrer Geltung ausdrücklich schriftlich zu.</span>
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">§ 2 Vertragsabschluss</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Der Vertrag kommt durch die Annahme des Angebots des Auftragnehmers durch den Auftraggeber zustande. Die Annahme kann schriftlich, per E-Mail oder durch schlüssiges Verhalten erfolgen.
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">§ 3 Leistungen</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Der Umfang der vertraglichen Leistungen ergibt sich aus dem schriftlichen Angebot bzw. der Auftragsbestätigung. Zusätzliche Leistungen, die nicht im Angebot enthalten sind, werden gesondert berechnet.
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">§ 4 Preise und Zahlungsbedingungen</h2>
                        <p className="leading-relaxed font-normal text-lg space-y-2 text-foreground/90">
                            <span className="block">(1) Alle Preise verstehen sich in Euro inkl. der gesetzlichen Mehrwertsteuer, sofern nicht anders ausgewiesen.</span>
                            <span className="block">(2) Die Vergütung ist, sofern nichts anderes vereinbart ist, unmittelbar nach Erbringung der Dienstleistung fällig und in bar oder per Überweisung zu zahlen.</span>
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">§ 5 Haftung</h2>
                        <p className="leading-relaxed font-normal text-lg border-l-4 border-gold pl-4 py-2 mt-2 text-foreground/90 bg-card/40 rounded-r-2xl">
                            Der Auftragnehmer haftet nach den gesetzlichen Bestimmungen (HGB) für Schäden, die durch Verlust oder Beschädigung des Umzugsgutes in der Zeit von der Übernahme zur Beförderung bis zur Ablieferung entstehen. Die Haftung ist auf den gesetzlichen Höchstbetrag von <strong className="text-foreground font-bold">620 Euro pro Kubikmeter Laderaum</strong> beschränkt.
                        </p>
                    </section>

                    <section className="group">
                        <h2 className="text-xl font-extrabold mb-4 text-foreground uppercase tracking-wider group-hover:text-gold transition-colors">§ 6 Gerichtsstand</h2>
                        <p className="leading-relaxed font-normal text-lg text-foreground/90">
                            Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist der Sitz des Auftragnehmers, soweit der Auftraggeber Kaufmann ist.
                        </p>
                    </section>

                </div>
            </main>
        </div>
    );
}
