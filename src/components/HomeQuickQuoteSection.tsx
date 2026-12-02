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
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function HomeQuickQuoteSection() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [previewNotice, setPreviewNotice] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState('');

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        service: '',
        homeSize: '',
        date: '',
        floor: '',
        notes: '',
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        setPreviewNotice(null);

        const summaryLines = [
            form.service ? `Leistung: ${form.service}` : null,
            form.homeSize ? `Haushaltsgröße: ${form.homeSize}` : null,
            form.floor ? `Etage: ${form.floor}` : null,
            form.notes.trim() ? `Hinweise: ${form.notes.trim()}` : null,
        ].filter(Boolean);

        const payload = {
            customer: {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
            },
            moveType: form.service === 'Firmenumzug' ? 'firma' : 'privat',
            services: form.service ? [form.service] : [],
            addresses: {
                from: form.address.trim(),
                to: '',
            },
            details: {
                date: form.date || null,
            },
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
            setSuccess(true);
            setForm({
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                address: '',
                service: '',
                homeSize: '',
                date: '',
                floor: '',
                notes: '',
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
            className="py-20 lg:py-24 bg-card/60 dark:bg-[#0E1915] border-t border-border scroll-mt-24"
        >
            <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                    {/* Left Contact Info & Reassurance */}
                    <div className="lg:col-span-5 space-y-6">
                        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald dark:text-gold">
                            Angebot anfragen
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
                            Erzählen Sie uns, was bewegt werden soll.
                        </h2>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                            Je genauer die Angaben, desto präziser der Preis. Wir melden uns innerhalb eines Werktags – ohne Verkaufsdruck und ohne automatische Anrufe.
                        </p>

                        <div className="space-y-3 pt-1">
                            <a
                                href={BRAND.phoneHref}
                                className="flex items-center gap-4 bg-card dark:bg-[#13221C] p-4 rounded-2xl border border-border dark:border-[#233B31] hover:border-gold transition-colors shadow-2xs"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#0F3D32]/10 dark:bg-[#1A2E26] text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0">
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

                            <a
                                href={`mailto:${BRAND.email}`}
                                className="flex items-center gap-4 bg-card dark:bg-[#13221C] p-4 rounded-2xl border border-border dark:border-[#233B31] hover:border-gold transition-colors shadow-2xs"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#0F3D32]/10 dark:bg-[#1A2E26] text-[#0F3D32] dark:text-[#34D399] flex items-center justify-center shrink-0">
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

                            <a
                                href={`https://wa.me/${BRAND.whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-4 bg-card dark:bg-[#13221C] p-4 rounded-2xl border border-border dark:border-[#233B31] hover:border-[#25D366]/60 transition-colors shadow-2xs"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#25D366]/15 text-[#15803D] dark:text-[#25D366] flex items-center justify-center shrink-0">
                                    <MessageCircle className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
                                        WhatsApp
                                    </div>
                                    <div className="text-sm sm:text-base font-extrabold text-foreground">
                                        Schnell fragen &amp; Foto senden
                                    </div>
                                </div>
                            </a>
                        </div>

                        <div className="inline-flex items-center gap-2.5 bg-[#0F3D32]/8 dark:bg-[#13221C] border border-[#0F3D32]/15 dark:border-[#233B31] text-emerald dark:text-[#A1B8AD] text-xs font-semibold px-4 py-3 rounded-xl w-full">
                            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald dark:text-[#34D399]" />
                            <span>Ihre Daten werden ausschließlich zur Bearbeitung der Anfrage verwendet.</span>
                        </div>
                    </div>

                    {/* Right Inline Form Card */}
                    <div className="lg:col-span-7 bg-card dark:bg-[#13221C] rounded-3xl p-6 sm:p-8 border border-border dark:border-[#233B31] shadow-md">
                        {success ? (
                            <div className="py-12 text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-emerald/15 text-emerald dark:text-[#34D399] flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-9 h-9" />
                                </div>
                                <h3 className="text-2xl font-black text-foreground">
                                    {previewNotice ? 'Demo-Anfrage simuliert' : 'Vielen Dank für Ihre Anfrage!'}
                                </h3>
                                <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                                    {previewNotice ||
                                        'Wir haben Ihre Angaben erhalten und melden uns innerhalb eines Werktags mit Ihrem unverbindlichen Festpreis-Angebot.'}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSuccess(false)}
                                    className="mt-2 text-sm font-bold text-emerald dark:text-gold underline underline-offset-4"
                                >
                                    Weitere Anfrage senden
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="hq-firstName" className="block text-xs font-bold text-foreground mb-1.5">
                                            Vorname *
                                        </label>
                                        <input
                                            id="hq-firstName"
                                            name="firstName"
                                            type="text"
                                            required
                                            value={form.firstName}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="hq-lastName" className="block text-xs font-bold text-foreground mb-1.5">
                                            Nachname *
                                        </label>
                                        <input
                                            id="hq-lastName"
                                            name="lastName"
                                            type="text"
                                            required
                                            value={form.lastName}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="hq-email" className="block text-xs font-bold text-foreground mb-1.5">
                                            E-Mail *
                                        </label>
                                        <input
                                            id="hq-email"
                                            name="email"
                                            type="email"
                                            required
                                            value={form.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="hq-phone" className="block text-xs font-bold text-foreground mb-1.5">
                                            Telefon *
                                        </label>
                                        <input
                                            id="hq-phone"
                                            name="phone"
                                            type="tel"
                                            required
                                            value={form.phone}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="hq-address" className="block text-xs font-bold text-foreground mb-1.5">
                                        Adresse / Objekt
                                    </label>
                                    <input
                                        id="hq-address"
                                        name="address"
                                        type="text"
                                        placeholder="Straße, Hausnummer, PLZ"
                                        value={form.address}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="hq-service" className="block text-xs font-bold text-foreground mb-1.5">
                                            Leistung
                                        </label>
                                        <select
                                            id="hq-service"
                                            name="service"
                                            value={form.service}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        >
                                            <option value="">Bitte wählen ...</option>
                                            <option value="Privatumzug">Privatumzug</option>
                                            <option value="Firmenumzug">Firmenumzug</option>
                                            <option value="Entrümpelung">Entrümpelung</option>
                                            <option value="Haushaltsauflösung">Haushaltsauflösung</option>
                                            <option value="Möbeltransport & Montage">Möbeltransport &amp; Montage</option>
                                            <option value="Packservice">Packservice</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="hq-homeSize" className="block text-xs font-bold text-foreground mb-1.5">
                                            Haushaltsgröße
                                        </label>
                                        <select
                                            id="hq-homeSize"
                                            name="homeSize"
                                            value={form.homeSize}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        >
                                            <option value="">Bitte wählen ...</option>
                                            <option value="1–2 Zimmer">1–2 Zimmer</option>
                                            <option value="3–4 Zimmer">3–4 Zimmer</option>
                                            <option value="Haus / 5+ Zimmer">Haus / 5+ Zimmer</option>
                                            <option value="Büro / Gewerbe">Büro / Gewerbe</option>
                                            <option value="Keller / Garage / Einzelstücke">Keller / Garage / Einzelstücke</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="hq-date" className="block text-xs font-bold text-foreground mb-1.5">
                                            Wunschtermin
                                        </label>
                                        <input
                                            id="hq-date"
                                            name="date"
                                            type="date"
                                            value={form.date}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="hq-floor" className="block text-xs font-bold text-foreground mb-1.5">
                                            Etage
                                        </label>
                                        <select
                                            id="hq-floor"
                                            name="floor"
                                            value={form.floor}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                                        >
                                            <option value="">Bitte wählen ...</option>
                                            <option value="Erdgeschoss">Erdgeschoss</option>
                                            <option value="1.–2. OG (mit Aufzug)">1.–2. OG (mit Aufzug)</option>
                                            <option value="1.–2. OG (ohne Aufzug)">1.–2. OG (ohne Aufzug)</option>
                                            <option value="3.+ OG (mit Aufzug)">3.+ OG (mit Aufzug)</option>
                                            <option value="3.+ OG (ohne Aufzug)">3.+ OG (ohne Aufzug)</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="hq-notes" className="block text-xs font-bold text-foreground mb-1.5">
                                        Was sollten wir wissen? (optional)
                                    </label>
                                    <textarea
                                        id="hq-notes"
                                        name="notes"
                                        rows={3}
                                        maxLength={500}
                                        placeholder="Besonderheiten, sperrige Möbel, Zeitfenster ..."
                                        value={form.notes}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-border dark:border-[#233B31] bg-background dark:bg-[#0B1411] text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                                    />
                                    <div className="text-[11px] text-muted-foreground mt-1">
                                        Maximal 500 Zeichen ({form.notes.length}/500)
                                    </div>
                                </div>

                                {errorMsg && (
                                    <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                                        {errorMsg}
                                    </p>
                                )}

                                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border/70">
                                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Lock className="w-3.5 h-3.5" />
                                        Keine Weitergabe an Dritte. Kein Newsletter.
                                    </span>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="inline-flex items-center justify-center gap-2 bg-[#0F3D32] hover:bg-[#165345] dark:bg-[#E5B842] dark:hover:bg-[#F5D77F] text-white dark:text-[#08110D] font-extrabold px-6 py-3 rounded-xl shadow-md text-sm transition-all disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Send className="w-4 h-4" />
                                        )}
                                        <span>Anfrage senden</span>
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
