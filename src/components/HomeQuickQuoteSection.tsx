'use client';

import { useState, FormEvent } from 'react';
import {
    Phone,
    Mail,
    MessageCircle,
    ShieldCheck,
    Lock,
    Send,
    CheckCircle2,
    Loader2,
    Clock,
    Truck,
    Users,
    Route,
    Camera,
    Sparkles,
    Check,
    Building2,
    User,
    MapPin,
    Calendar,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

type CustomerType = 'privat' | 'firma';
type PricingOption = 'stundenbasis' | 'festpreis';
type HelperCount = '0' | '1' | '2' | '3+';

const FLOOR_OPTIONS = [
    { label: 'Erdgeschoss (EG)', value: 0 },
    { label: '1. OG', value: 1 },
    { label: '2. OG', value: 2 },
    { label: '3. OG', value: 3 },
    { label: '4. OG', value: 4 },
    { label: '5.+ OG', value: 5 },
];

export default function HomeQuickQuoteSection() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [previewNotice, setPreviewNotice] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState('');

    const [customerType, setCustomerType] = useState<CustomerType>('privat');
    const [pricingOption, setPricingOption] = useState<PricingOption>('festpreis');
    const [extraHelpers, setExtraHelpers] = useState<HelperCount>('1');

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        date: '',
        timeSlot: 'Flexibel',
        fromAddress: '',
        fromFloor: '0',
        fromElevator: 'nein',
        toAddress: '',
        toFloor: '0',
        toElevator: 'nein',
        transportNotes: '',
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleCustomerTypeChange = (nextType: CustomerType) => {
        setCustomerType(nextType);
        if (nextType === 'firma' && pricingOption === 'stundenbasis') {
            setPricingOption('festpreis');
        }
    };

    const selectOptionAndScroll = (option: PricingOption) => {
        setPricingOption(option);
        if (option === 'stundenbasis') {
            setCustomerType('privat');
        }
        setSuccess(false);
        const el = document.getElementById('anfrage-formular');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const getHourlyEstimate = () => {
        if (extraHelpers === '3+') return 'ab 174 € / Std.';
        const count = Number(extraHelpers);
        const total = 69 + count * 35;
        return `${total} € / Std.`;
    };

    const getFloorLabel = (val: string) =>
        FLOOR_OPTIONS.find((f) => String(f.value) === val)?.label || `${val}. OG`;

    const buildWhatsAppMessage = () => {
        const optionText =
            pricingOption === 'stundenbasis' && customerType === 'privat'
                ? `Stundenbasis (LKW 3,5t + Fahrer 69 €/Std., + ${extraHelpers} Träger à 35 €/Std., 2,00 €/km inkl. MwSt.)`
                : customerType === 'firma'
                ? 'Individuelles Gewerbe-Angebot (Festpreis)'
                : 'Festpreis-Angebot (Fotos/Video folgen hier im Chat)';

        const fullName = [form.firstName.trim(), form.lastName.trim()].filter(Boolean).join(' ');
        const formattedDate = form.date
            ? new Date(`${form.date}T00:00:00`).toLocaleDateString('de-DE')
            : 'Noch offen';

        const lines = [
            'NEUE UMZUGSANFRAGE – ALPHARAUM',
            '────────────────────',
            'KUNDENDATEN',
            `Kundenart: ${customerType === 'firma' ? 'Gewerbekunde' : 'Privatkunde'}`,
            fullName ? `Name: ${fullName}` : null,
            form.phone.trim() ? `Telefon: ${form.phone.trim()}` : null,
            form.email.trim() ? `E-Mail: ${form.email.trim()}` : null,
            '',
            'GEWÄHLTE OPTION',
            optionText,
            `Wunschtermin: ${formattedDate} (${form.timeSlot})`,
            '',
            'UMZUGSDATEN',
            `Start: ${form.fromAddress.trim() || 'Wird im Chat genannt'} | ${getFloorLabel(form.fromFloor)} | Aufzug: ${form.fromElevator === 'ja' ? 'Ja' : 'Nein'}`,
            `Ziel: ${form.toAddress.trim() || 'Wird im Chat genannt'} | ${getFloorLabel(form.toFloor)} | Aufzug: ${form.toElevator === 'ja' ? 'Ja' : 'Nein'}`,
            '',
            'UMZUGSGUT / HINWEISE',
            form.transportNotes.trim() || 'Ich sende Ihnen direkt Fotos/ein kurzes Video für das Angebot.',
            '────────────────────',
            'Bitte melden Sie sich für ein unverbindliches Angebot. Vielen Dank!',
        ].filter((line) => line !== null);

        return lines.join('\n');
    };

    const getWhatsAppHref = () =>
        `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(buildWhatsAppMessage())}`;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        setPreviewNotice(null);

        const waUrlSnapshot = getWhatsAppHref();

        const serviceLabel =
            pricingOption === 'stundenbasis' && customerType === 'privat'
                ? `Stundenbasis (LKW+Fahrer + ${extraHelpers} Träger)`
                : customerType === 'firma'
                ? 'Gewerbe-Angebot (Individuell)'
                : 'Festpreis-Angebot';

        const summaryLines = [
            `Kundenart: ${customerType === 'firma' ? 'Gewerbekunde' : 'Privatkunde'}`,
            `Option: ${serviceLabel}`,
            pricingOption === 'stundenbasis' && customerType === 'privat'
                ? `Tarif: ${getHourlyEstimate()} inkl. MwSt. + 2,00 €/km`
                : null,
            `Uhrzeit: ${form.timeSlot}`,
            `Start-Etage: ${getFloorLabel(form.fromFloor)} (Aufzug: ${form.fromElevator === 'ja' ? 'Ja' : 'Nein'})`,
            `Ziel-Etage: ${getFloorLabel(form.toFloor)} (Aufzug: ${form.toElevator === 'ja' ? 'Ja' : 'Nein'})`,
            form.transportNotes.trim() ? `Umzugsgut: ${form.transportNotes.trim()}` : null,
        ].filter(Boolean);

        const payload = {
            customer: {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
            },
            moveType: customerType,
            services: [serviceLabel],
            addresses: {
                from: form.fromAddress.trim(),
                to: form.toAddress.trim(),
            },
            details: {
                floorsFrom: Number(form.fromFloor) || 0,
                floorsTo: Number(form.toFloor) || 0,
                elevatorFrom: form.fromElevator === 'ja',
                elevatorTo: form.toElevator === 'ja',
                date: form.date || null,
            },
            inventoryText: form.transportNotes.trim(),
            message: summaryLines.join(' | '),
        };

        try {
            const res = await fetch('/api/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || 'Bitte überprüfen Sie Ihre Pflichtangaben.');
            }
            if (data.preview) {
                setPreviewNotice(
                    data.message ||
                        'Vorschau-Modus (Demo): Ihre Test-Anfrage wurde nur simuliert – kein echter Versand.'
                );
            }
            setLastWhatsAppUrl(waUrlSnapshot);
            setSuccess(true);
            setForm({
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                date: '',
                timeSlot: 'Flexibel',
                fromAddress: '',
                fromFloor: '0',
                fromElevator: 'nein',
                toAddress: '',
                toFloor: '0',
                toElevator: 'nein',
                transportNotes: '',
            });
        } catch (err) {
            setErrorMsg(
                err instanceof Error ? err.message : 'Ein unerwarteter Fehler ist aufgetreten.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section
            id="angebot-anfragen"
            className="py-20 lg:py-24 bg-card/60 border-t border-border scroll-mt-24"
        >
            <div className="container max-w-[1440px] mx-auto px-4 sm:px-6 space-y-14 lg:space-y-16">
                {/* PART 1: TWO PRICING OPTIONS (STUNDENBASIS vs. FESTPREIS) */}
                <div>
                    <div className="max-w-3xl mx-auto text-center mb-10 lg:mb-12">
                        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald">
                            Transparente Konditionen
                        </span>
                        <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-foreground tracking-tight leading-tight mt-2">
                            Sie haben die Wahl – flexibel nach Stunde oder zum Festpreis.
                        </h2>
                        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
                            Wählen Sie das Modell, das am besten zu Ihrem Umzug passt – klar kalkuliert, ohne versteckte Gebühren.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 max-w-6xl mx-auto">
                        {/* Option 1: Flexibel auf Stundenbasis */}
                        <div
                            className={`rounded-3xl p-7 sm:p-8 bg-card border-2 transition-all flex flex-col justify-between shadow-sm hover:shadow-xl ${
                                pricingOption === 'stundenbasis'
                                    ? 'border-[#0F3D32] ring-2 ring-[#0F3D32]/15'
                                    : 'border-border'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#0F3D32]/10 text-[#0F3D32]">
                                        <Clock className="w-3.5 h-3.5" />
                                        Option 1 · Privatkunden
                                    </span>
                                    <span className="text-xs font-bold text-muted-foreground">
                                        inkl. MwSt.
                                    </span>
                                </div>

                                <h3 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                                    Flexibel auf Stundenbasis
                                </h3>
                                <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
                                    Ideal, wenn Sie selbst mit anpacken oder nur gezielt Unterstützung brauchen:
                                </p>

                                {/* 3 Clear Price Rows */}
                                <div className="mt-6 space-y-3">
                                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-background border border-border">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-9 h-9 rounded-xl bg-[#0F3D32]/10 text-[#0F3D32] flex items-center justify-center shrink-0">
                                                <Truck className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm font-bold text-foreground">
                                                LKW (3,5 t) inklusive Fahrer
                                            </span>
                                        </div>
                                        <span className="text-base sm:text-lg font-black text-[#0F3D32] whitespace-nowrap">
                                            69 € <span className="text-xs font-bold text-muted-foreground">/ Std.</span>
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-background border border-border">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-9 h-9 rounded-xl bg-[#0F3D32]/10 text-[#0F3D32] flex items-center justify-center shrink-0">
                                                <Users className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm font-bold text-foreground">
                                                Zusätzlicher Träger
                                            </span>
                                        </div>
                                        <span className="text-base sm:text-lg font-black text-[#0F3D32] whitespace-nowrap">
                                            35 € <span className="text-xs font-bold text-muted-foreground">/ Std.</span>
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-background border border-border">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-9 h-9 rounded-xl bg-[#0F3D32]/10 text-[#0F3D32] flex items-center justify-center shrink-0">
                                                <Route className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-sm font-bold text-foreground">
                                                    Transportkilometer
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    direkt ab Beladestelle
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-base sm:text-lg font-black text-[#0F3D32] whitespace-nowrap">
                                            2,00 € <span className="text-xs font-bold text-muted-foreground">/ km</span>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-7 pt-5 border-t border-border">
                                <button
                                    type="button"
                                    onClick={() => selectOptionAndScroll('stundenbasis')}
                                    className="w-full inline-flex items-center justify-center gap-2 bg-[#0F3D32] hover:bg-[#165345] text-white font-extrabold px-6 py-3.5 rounded-xl shadow-md text-sm sm:text-base transition-all"
                                >
                                    <Clock className="w-4 h-4 text-[#F5D77F]" />
                                    <span>Stunden-Team anfragen</span>
                                </button>
                            </div>
                        </div>

                        {/* Option 2: Kalkulierbar zum Festpreis (Highlighted Royal Emerald) */}
                        <div
                            className={`rounded-3xl p-7 sm:p-8 bg-gradient-to-br from-[#07261C] via-[#0B3327] to-[#07261C] text-[#F5F8F6] border-2 transition-all flex flex-col justify-between shadow-xl ${
                                pricingOption === 'festpreis'
                                    ? 'border-[#E5B842] ring-2 ring-[#E5B842]/30'
                                    : 'border-[#D4AF37]/40'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#E5B842]/20 text-[#F5D77F] border border-[#E5B842]/40">
                                        <Sparkles className="w-3.5 h-3.5" />
                                        Option 2 · Empfohlen
                                    </span>
                                    <span className="text-xs font-bold text-[#A1B8AD]">
                                        Privat &amp; Gewerbe
                                    </span>
                                </div>

                                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                    Kalkulierbar zum Festpreis
                                </h3>
                                <p className="text-sm sm:text-base text-[#C7D7CF] mt-2 leading-relaxed">
                                    Lehnen Sie sich zurück: Senden Sie uns vorab Fotos oder ein kurzes Video Ihres Umzugsguts (inkl. Infos zu Stockwerken &amp; Aufzug). Wir kalkulieren den Aufwand und nennen Ihnen einen festen Gesamtpreis.
                                </p>

                                <ul className="mt-6 space-y-3">
                                    {[
                                        'Schriftlicher, verbindlicher Gesamtpreis ohne Nachträge',
                                        'Fotos oder kurzes Video bequem direkt per WhatsApp senden',
                                        'Kostenlose & unverbindliche Kalkulation innerhalb von 24 h',
                                        'Perfekt für Komplettumzüge, Firmenumzüge & Entrümpelungen',
                                    ].map((point) => (
                                        <li key={point} className="flex items-start gap-3 text-sm text-[#EAF2EE]">
                                            <span className="w-5 h-5 rounded-full bg-[#E5B842]/20 text-[#F5D77F] flex items-center justify-center shrink-0 mt-0.5">
                                                <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                            </span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-7 pt-5 border-t border-white/15">
                                <button
                                    type="button"
                                    onClick={() => selectOptionAndScroll('festpreis')}
                                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#E5B842] via-[#D4AF37] to-[#C29320] hover:brightness-105 text-[#08110D] font-black px-6 py-3.5 rounded-xl shadow-lg text-sm sm:text-base transition-all"
                                >
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>Kostenloses Festpreis-Angebot anfordern</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Legal Pricing Notice */}
                    <p className="max-w-4xl mx-auto text-center text-xs sm:text-sm text-muted-foreground mt-5 leading-relaxed">
                        <strong className="text-foreground">Hinweis:</strong> Alle genannten Stundenpreise verstehen sich{' '}
                        <strong className="text-foreground">inkl. MwSt.</strong> und gelten ausschließlich für Privatkunden. Für gewerbliche Anfragen erstellen wir Ihnen gerne ein individuelles Angebot.
                    </p>
                </div>

                {/* PART 2: TWO-COLUMN CONTACT + PRACTICAL COMPACT QUOTE FORM */}
                <div
                    id="anfrage-formular"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start scroll-mt-28 pt-2"
                >
                    {/* Left Column: Prominent WhatsApp Photo Card FIRST + Phone + Email */}
                    <div className="lg:col-span-5 space-y-5">
                        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald">
                            Angebot anfragen
                        </span>
                        <h3 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
                            Jetzt unverbindlich anfragen.
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                            Je genauer die Angaben, desto präziser der Preis. Wir melden uns innerhalb eines Werktags – ohne Verkaufsdruck und ohne automatische Anrufe.
                        </p>

                        <div className="space-y-3 pt-1">
                            {/* PROMINENT #1 CARD: WhatsApp Fotos & Video für Festpreis */}
                            <a
                                href={getWhatsAppHref()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block bg-[#25D366]/10 hover:bg-[#25D366]/15 p-4 sm:p-5 rounded-2xl border-2 border-[#25D366]/50 hover:border-[#25D366] transition-all shadow-sm"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                        <Camera className="w-6 h-6" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#15803D]">
                                            <MessageCircle className="w-3.5 h-3.5" />
                                            WhatsApp · Fotos &amp; Video
                                        </div>
                                        <div className="text-sm sm:text-base font-black text-foreground mt-0.5 leading-snug">
                                            Fotos oder kurzes Video für Festpreis senden
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                            Am schnellsten direkt vom Handy senden – Ihre Formular-Angaben werden automatisch übernommen ({BRAND.phoneDisplay.replace(/^(\d{4})(\d+)/, '$1 $2')}).
                                        </p>
                                    </div>
                                </div>
                            </a>

                            {/* Card #2: Telefon */}
                            <a
                                href={BRAND.phoneHref}
                                className="flex items-center gap-4 bg-card p-4 rounded-2xl border border-border hover:border-gold transition-colors shadow-2xs"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#0F3D32]/10 text-[#0F3D32] flex items-center justify-center shrink-0">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
                                        Telefon
                                    </div>
                                    <div className="text-sm sm:text-base font-extrabold text-foreground">
                                        0178 2722300
                                    </div>
                                </div>
                            </a>

                            {/* Card #3: E-Mail */}
                            <a
                                href={`mailto:${BRAND.email}`}
                                className="flex items-center gap-4 bg-card p-4 rounded-2xl border border-border hover:border-gold transition-colors shadow-2xs"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#0F3D32]/10 text-[#0F3D32] flex items-center justify-center shrink-0">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
                                        E-Mail
                                    </div>
                                    <div className="text-sm sm:text-base font-extrabold text-foreground truncate">
                                        {BRAND.email}
                                    </div>
                                </div>
                            </a>
                        </div>

                        <div className="inline-flex items-center gap-2.5 bg-[#0F3D32]/8 border border-[#0F3D32]/15 text-emerald text-xs font-semibold px-4 py-3 rounded-xl w-full">
                            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald" />
                            <span>Ihre Daten werden ausschließlich zur Bearbeitung der Anfrage verwendet.</span>
                        </div>
                    </div>

                    {/* Right Column: Compact Practical Quote Form */}
                    <div className="lg:col-span-7 bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-md">
                        {success ? (
                            <div className="py-10 text-center space-y-5">
                                <div className="w-16 h-16 rounded-full bg-emerald/15 text-emerald flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-9 h-9" />
                                </div>
                                <h3 className="text-2xl font-black text-foreground">
                                    {previewNotice ? 'Demo-Anfrage simuliert' : 'Vielen Dank für Ihre Anfrage!'}
                                </h3>
                                <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                                    {previewNotice ||
                                        'Wir haben Ihre Angaben erhalten und melden uns innerhalb eines Werktags. Möchten Sie direkt Fotos oder ein kurzes Video mitschicken?'}
                                </p>

                                {lastWhatsAppUrl && (
                                    <div className="pt-1">
                                        <a
                                            href={lastWhatsAppUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold px-6 py-3.5 rounded-xl shadow-md text-sm transition-all"
                                        >
                                            <MessageCircle className="w-5 h-5" />
                                            <span>Zusammenfassung &amp; Fotos jetzt per WhatsApp senden</span>
                                        </a>
                                    </div>
                                )}

                                <div>
                                    <button
                                        type="button"
                                        onClick={() => setSuccess(false)}
                                        className="text-sm font-bold text-emerald underline underline-offset-4"
                                    >
                                        Weitere Anfrage senden
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* 1. Kundenart */}
                                <div>
                                    <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-muted-foreground mb-2">
                                        1. Kundenart
                                    </span>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleCustomerTypeChange('privat')}
                                            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-extrabold transition-all ${
                                                customerType === 'privat'
                                                    ? 'bg-[#0F3D32] text-white border-[#0F3D32] shadow-sm'
                                                    : 'bg-background text-foreground border-border hover:border-gold'
                                            }`}
                                        >
                                            <User className="w-4 h-4" />
                                            <span>Privatkunde</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleCustomerTypeChange('firma')}
                                            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-extrabold transition-all ${
                                                customerType === 'firma'
                                                    ? 'bg-[#0F3D32] text-white border-[#0F3D32] shadow-sm'
                                                    : 'bg-background text-foreground border-border hover:border-gold'
                                            }`}
                                        >
                                            <Building2 className="w-4 h-4" />
                                            <span>Gewerbekunde</span>
                                        </button>
                                    </div>
                                    {customerType === 'firma' && (
                                        <p className="text-xs text-muted-foreground mt-2 bg-background px-3 py-2 rounded-lg border border-border">
                                            Für Gewerbekunden erstellen wir ein individuelles Angebot (die Privatkunden-Stundenpreise gelten hier nicht).
                                        </p>
                                    )}
                                </div>

                                {/* 2. Gewünschte Option */}
                                <div>
                                    <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-muted-foreground mb-2">
                                        2. Gewünschte Option
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            disabled={customerType === 'firma'}
                                            onClick={() => setPricingOption('stundenbasis')}
                                            className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                                                pricingOption === 'stundenbasis' && customerType === 'privat'
                                                    ? 'border-[#0F3D32] bg-[#0F3D32]/5'
                                                    : 'border-border bg-background hover:border-gold/60'
                                            } ${customerType === 'firma' ? 'opacity-45 cursor-not-allowed' : ''}`}
                                        >
                                            <div className="font-extrabold text-sm text-foreground flex items-center justify-between">
                                                <span>Stundenbasis</span>
                                                <span className="text-[11px] font-bold text-emerald">69 € / 35 €</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                69 € LKW+Fahrer / 35 € je Träger
                                            </p>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setPricingOption('festpreis')}
                                            className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                                                pricingOption === 'festpreis' || customerType === 'firma'
                                                    ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                                                    : 'border-border bg-background hover:border-gold/60'
                                            }`}
                                        >
                                            <div className="font-extrabold text-sm text-foreground flex items-center justify-between">
                                                <span>Festpreis-Angebot</span>
                                                <span className="text-[11px] font-bold text-[#926C15]">Empfohlen</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                Fester Gesamtpreis vorab (gern mit Fotos)
                                            </p>
                                        </button>
                                    </div>

                                    {/* Conditional Extra Helpers Selector for Stundenbasis */}
                                    {pricingOption === 'stundenbasis' && customerType === 'privat' && (
                                        <div className="mt-3 p-4 rounded-2xl bg-background border border-[#0F3D32]/20 space-y-2.5">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-xs font-bold text-foreground">
                                                    Wie viele zusätzliche Träger werden benötigt?
                                                </span>
                                                <span className="text-xs font-extrabold text-emerald">
                                                    {getHourlyEstimate()} inkl. MwSt. + 2,00 €/km
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-4 gap-2">
                                                {(['0', '1', '2', '3+'] as HelperCount[]).map((cnt) => (
                                                    <button
                                                        key={cnt}
                                                        type="button"
                                                        onClick={() => setExtraHelpers(cnt)}
                                                        className={`py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-all ${
                                                            extraHelpers === cnt
                                                                ? 'bg-[#0F3D32] text-white border-[#0F3D32]'
                                                                : 'bg-card text-foreground border-border hover:border-gold'
                                                        }`}
                                                    >
                                                        {cnt === '0' ? '0 Träger' : `${cnt} Träger`}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 3. Wunschtermin & Uhrzeit */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="hq-date" className="flex items-center gap-1.5 text-xs font-bold text-foreground mb-1.5">
                                            <Calendar className="w-3.5 h-3.5 text-emerald" />
                                            Wunschtermin
                                        </label>
                                        <input
                                            id="hq-date"
                                            name="date"
                                            type="date"
                                            value={form.date}
                                            onChange={handleChange}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="hq-timeSlot" className="block text-xs font-bold text-foreground mb-1.5">
                                            Ca. Uhrzeit
                                        </label>
                                        <select
                                            id="hq-timeSlot"
                                            name="timeSlot"
                                            value={form.timeSlot}
                                            onChange={handleChange}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        >
                                            <option value="Flexibel">Flexibel</option>
                                            <option value="Vormittags (08:00–12:00)">Vormittags (08:00–12:00)</option>
                                            <option value="Mittags (12:00–15:00)">Mittags (12:00–15:00)</option>
                                            <option value="Nachmittags (15:00–19:00)">Nachmittags (15:00–19:00)</option>
                                        </select>
                                    </div>
                                </div>

                                {/* 4. Startadresse & Zieladresse (with Etage + Aufzug) */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Start */}
                                    <div className="p-4 rounded-2xl bg-background/80 border border-border space-y-3">
                                        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald">
                                            <MapPin className="w-3.5 h-3.5" />
                                            Startadresse (Auszug)
                                        </div>
                                        <input
                                            id="hq-fromAddress"
                                            name="fromAddress"
                                            type="text"
                                            placeholder="PLZ / Ort / Straße"
                                            autoComplete="street-address"
                                            data-lpignore="true"
                                            data-1p-ignore="true"
                                            value={form.fromAddress}
                                            onChange={handleChange}
                                            className="w-full px-3.5 py-2 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <select
                                                aria-label="Start Etage"
                                                name="fromFloor"
                                                value={form.fromFloor}
                                                onChange={handleChange}
                                                className="w-full px-2.5 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gold"
                                            >
                                                {FLOOR_OPTIONS.map((f) => (
                                                    <option key={f.value} value={f.value}>
                                                        {f.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <select
                                                aria-label="Start Aufzug"
                                                name="fromElevator"
                                                value={form.fromElevator}
                                                onChange={handleChange}
                                                className="w-full px-2.5 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gold"
                                            >
                                                <option value="nein">Aufzug: Nein</option>
                                                <option value="ja">Aufzug: Ja</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Ziel */}
                                    <div className="p-4 rounded-2xl bg-background/80 border border-border space-y-3">
                                        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald">
                                            <MapPin className="w-3.5 h-3.5" />
                                            Zieladresse (Einzug)
                                        </div>
                                        <input
                                            id="hq-toAddress"
                                            name="toAddress"
                                            type="text"
                                            placeholder="PLZ / Ort / Straße"
                                            data-lpignore="true"
                                            data-1p-ignore="true"
                                            value={form.toAddress}
                                            onChange={handleChange}
                                            className="w-full px-3.5 py-2 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <select
                                                aria-label="Ziel Etage"
                                                name="toFloor"
                                                value={form.toFloor}
                                                onChange={handleChange}
                                                className="w-full px-2.5 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gold"
                                            >
                                                {FLOOR_OPTIONS.map((f) => (
                                                    <option key={f.value} value={f.value}>
                                                        {f.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <select
                                                aria-label="Ziel Aufzug"
                                                name="toElevator"
                                                value={form.toElevator}
                                                onChange={handleChange}
                                                className="w-full px-2.5 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gold"
                                            >
                                                <option value="nein">Aufzug: Nein</option>
                                                <option value="ja">Aufzug: Ja</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* 5. Was wird transportiert? + WhatsApp Foto Hint */}
                                <div>
                                    <label htmlFor="hq-transportNotes" className="block text-xs font-bold text-foreground mb-1.5">
                                        Was wird transportiert? (besonders hilfreich für Festpreis)
                                    </label>
                                    <textarea
                                        id="hq-transportNotes"
                                        name="transportNotes"
                                        rows={3}
                                        maxLength={500}
                                        placeholder="z. B. 2-Zimmer-Wohnung, Waschmaschine, Couch, Kleiderschrank ..."
                                        value={form.transportNotes}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                                    />
                                    <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5 text-[11px] text-muted-foreground">
                                        <span>Maximal 500 Zeichen ({form.transportNotes.length}/500)</span>
                                        <a
                                            href={getWhatsAppHref()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-bold text-[#15803D] hover:underline"
                                        >
                                            <Camera className="w-3.5 h-3.5" />
                                            <span>Fotos/Video direkt per WhatsApp senden</span>
                                        </a>
                                    </div>
                                </div>

                                {/* 6. Kontaktdaten */}
                                <div className="space-y-3 pt-1">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label htmlFor="hq-firstName" className="block text-xs font-bold text-foreground mb-1">
                                                Vorname *
                                            </label>
                                            <input
                                                id="hq-firstName"
                                                name="firstName"
                                                type="text"
                                                required
                                                autoComplete="given-name"
                                                data-lpignore="true"
                                                data-1p-ignore="true"
                                                value={form.firstName}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="hq-lastName" className="block text-xs font-bold text-foreground mb-1">
                                                Nachname *
                                            </label>
                                            <input
                                                id="hq-lastName"
                                                name="lastName"
                                                type="text"
                                                required
                                                autoComplete="family-name"
                                                data-lpignore="true"
                                                data-1p-ignore="true"
                                                value={form.lastName}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label htmlFor="hq-phone" className="block text-xs font-bold text-foreground mb-1">
                                                Telefonnummer *
                                            </label>
                                            <input
                                                id="hq-phone"
                                                name="phone"
                                                type="tel"
                                                required
                                                autoComplete="tel"
                                                data-lpignore="true"
                                                data-1p-ignore="true"
                                                value={form.phone}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="hq-email" className="block text-xs font-bold text-foreground mb-1">
                                                E-Mail-Adresse *
                                            </label>
                                            <input
                                                id="hq-email"
                                                name="email"
                                                type="email"
                                                required
                                                autoComplete="email"
                                                data-lpignore="true"
                                                data-1p-ignore="true"
                                                value={form.email}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {errorMsg && (
                                    <p className="text-xs font-semibold text-red-600">{errorMsg}</p>
                                )}

                                {/* 7. Dual Submit + Direct WhatsApp Bar */}
                                <div className="pt-3 border-t border-border/70 space-y-3">
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                                        <a
                                            href={getWhatsAppHref()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center gap-2 bg-[#25D366]/12 hover:bg-[#25D366]/20 text-[#15803D] border border-[#25D366]/50 font-extrabold px-5 py-3 rounded-xl text-sm transition-all"
                                        >
                                            <MessageCircle className="w-4 h-4" />
                                            <span>Direkt per WhatsApp</span>
                                        </a>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="inline-flex items-center justify-center gap-2 bg-[#0F3D32] hover:bg-[#165345] text-white font-extrabold px-6 py-3 rounded-xl shadow-md text-sm transition-all disabled:opacity-50"
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Send className="w-4 h-4" />
                                            )}
                                            <span>Unverbindlich anfragen</span>
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Lock className="w-3.5 h-3.5 shrink-0" />
                                        <span>Keine Weitergabe an Dritte. Kein Newsletter.</span>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
