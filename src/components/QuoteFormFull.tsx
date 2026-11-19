'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Loader2, Plus, MessageCircle, Armchair } from 'lucide-react';
import SplitAddressAutocomplete from './SplitAddressAutocomplete';
import { BRAND } from '@/lib/brand';

type ItemKey = 'cartons';

interface ItemState {
    active: boolean;
    qty: number;
}

const FURNITURE_CHIPS = [
    'Bett',
    'Schrank',
    'Sofa',
    'Esstisch & Stühle',
    'Waschmaschine',
    'Trockner',
    'Küche',
    'Kühlschrank',
    'Herd',
    'Schreibtisch',
    'TV / Fernseher',
    'Kommode'
];

export default function QuoteFormFull() {
    const t = useTranslations('QuoteFormFull');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [previewNotice, setPreviewNotice] = useState<string | null>(null);
    const [inventoryText, setInventoryText] = useState('');
    const [whatsappUrl, setWhatsappUrl] = useState('');

    // Item States
    const [items, setItems] = useState<Record<ItemKey, ItemState>>({
        cartons: { active: false, qty: 10 },
    });

    const handleAddChip = (item: string) => {
        setInventoryText(prev => {
            const trimmed = prev.trim();
            if (!trimmed) return `• 1x ${item}`;
            return `${trimmed}\n• 1x ${item}`;
        });
    };

    const updateItem = (key: ItemKey, updates: Partial<ItemState>) => {
        setItems(prev => ({ ...prev, [key]: { ...prev[key], ...updates } }));
    };

    const toggleItem = (key: ItemKey) => {
        updateItem(key, { active: !items[key].active });
    };

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const fd = new FormData(e.currentTarget);

        // Prepare Items Array
        const itemsList = [];
        if (items.cartons.active) {
            itemsList.push({ key: 'cartons', qty: items.cartons.qty, label: 'Umzugskartons', size: {} });
        }

        const payload = {
            customer: {
                firstName: fd.get('firstName'),
                lastName: fd.get('lastName'),
                phone: fd.get('phone'),
                email: fd.get('email'),
            },
            moveType: fd.get('moveType'),
            services: fd.getAll('services'),
            addresses: {
                from: `${fd.get('addressFromStreet')}\n${fd.get('addressFromCity')}`,
                to: `${fd.get('addressToStreet')}\n${fd.get('addressToCity')}`,
            },
            details: {
                floorsFrom: Number(fd.get('floorsFrom')),
                floorsTo: Number(fd.get('floorsTo')),
                elevatorFrom: fd.get('elevatorFrom') === 'on',
                elevatorTo: fd.get('elevatorTo') === 'on',
                parking: fd.get('parking') === 'on',
                assembly: fd.get('assembly') === 'on',
                date: fd.get('date'),
            },
            items: itemsList,
            message: fd.get('message'),
            inventoryText,
        };

        const firstName = String(fd.get('firstName') || '');
        const lastName = String(fd.get('lastName') || '');
        const phone = String(fd.get('phone') || '');
        const fromStreet = String(fd.get('addressFromStreet') || '');
        const fromCity = String(fd.get('addressFromCity') || '');
        const toStreet = String(fd.get('addressToStreet') || '');
        const toCity = String(fd.get('addressToCity') || '');
        const floorsFrom = fd.get('floorsFrom') || '0';
        const elevatorFrom = fd.get('elevatorFrom') === 'on' ? 'Ja' : 'Nein';
        const floorsTo = fd.get('floorsTo') || '0';
        const elevatorTo = fd.get('elevatorTo') === 'on' ? 'Ja' : 'Nein';
        const rawDate = fd.get('date');
        const moveDate = rawDate ? new Date(String(rawDate)).toLocaleDateString('de-DE') : 'Nach Absprache';
        const cartonsInfo = items.cartons.active ? `ca. ${items.cartons.qty} Stück` : 'Keine';

        const waMessage = `Hallo ${BRAND.name},\n` +
            `ich habe soeben eine Umzugsanfrage über Ihre Webseite gestellt:\n\n` +
            `✦ *Kunde:* ${firstName} ${lastName}\n` +
            `✆ *Telefon:* ${phone}\n\n` +
            `⦿ *Auszug (Von):* ${fromStreet}, ${fromCity}\n` +
            `  Etage: ${floorsFrom}. OG | Aufzug: ${elevatorFrom}\n\n` +
            `⚑ *Einzug (Nach):* ${toStreet}, ${toCity}\n` +
            `  Etage: ${floorsTo}. OG | Aufzug: ${elevatorTo}\n\n` +
            (inventoryText.trim() ? `❖ *Möbelliste / Inventar:*\n${inventoryText.trim()}\n\n` : '') +
            `◆ *Kartons:* ${cartonsInfo}\n` +
            `✦ *Wunschtermin:* ${moveDate}\n\n` +
            `✓ Bitte senden Sie mir ein unverbindliches Angebot. Vielen Dank!`;

        const waUrl = `https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(waMessage)}`;
        setWhatsappUrl(waUrl);

        // Auto-open WhatsApp immediately in user gesture context (skipped in preview mode)
        const isPreviewUI = process.env.NEXT_PUBLIC_PREVIEW_MODE === 'true';
        if (!isPreviewUI) {
            try {
                window.open(waUrl, '_blank');
            } catch (e) {
                console.error('Auto open WhatsApp failed:', e);
            }
        }

        try {
            const res = await fetch('/api/requests', {
                method: 'POST',
                body: JSON.stringify(payload),
                headers: { 'Content-Type': 'application/json' }
            });
            const resData = await res.json().catch(() => ({}));
            if (res.ok) {
                if (resData.preview) {
                    setPreviewNotice(
                        resData.message ||
                        'Vorschau-Modus (Demo): Ihre Anfrage wurde nur in der Testumgebung simuliert – kein echter Versand.'
                    );
                }
                setSuccess(true);
            } else {
                alert('Fehler bei der Übermittlung. Bitte prüfen Sie Ihre Eingaben.');
            }
        } catch (error) {
            console.error(error);
            alert('Ein Fehler ist aufgetreten.');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="bg-card p-8 md:p-12 rounded-2xl shadow-xl text-center transition-colors duration-300 max-w-2xl mx-auto border border-border">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <span className="text-4xl font-bold">✓</span>
                </div>
                <h2 className="text-3xl font-extrabold text-foreground mb-3">
                    {previewNotice ? 'Demo-Test erfolgreich!' : 'Vielen Dank!'}
                </h2>
                <p className="text-base text-muted-foreground max-w-lg mx-auto mb-8 leading-relaxed">
                    {previewNotice ||
                        'Ihre Anfrage wurde erfolgreich gespeichert und gleichzeitig an unser WhatsApp-Team weitergeleitet.'}
                </p>

                {/* Direct WhatsApp Call to Action / Fallback (hidden in preview demo) */}
                {whatsappUrl && !previewNotice && (
                    <div className="p-6 bg-green-50/80 dark:bg-green-900/20 border-2 border-green-500/40 rounded-2xl shadow-sm text-center">
                        <div className="inline-flex items-center gap-2 text-green-700 dark:text-green-400 font-bold text-xs uppercase tracking-wider mb-2 bg-green-100 dark:bg-green-900/40 px-3 py-1 rounded-full">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                            WhatsApp Chat geöffnet
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                            WhatsApp Chat auf Ihrem Gerät
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mb-5 max-w-md mx-auto">
                            Falls sich WhatsApp nicht automatisch geöffnet hat, klicken Sie einfach hier:
                        </p>
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 text-base w-full sm:w-auto"
                        >
                            <MessageCircle size={22} className="fill-white" />
                            <span>WhatsApp Chat manuell öffnen</span>
                        </a>
                        <p className="text-[11px] text-muted-foreground mt-3">
                            Direkt an: {BRAND.phoneIntl} ({BRAND.name})
                        </p>
                    </div>
                )}
            </div>
        );
    }

    const SERVICES = [
        { id: 'Umzug', label: t('services.move') },
        { id: 'Entrümpelung', label: t('services.clearance') },
        { id: 'Transport', label: t('services.transport') },
        { id: 'Packservice', label: t('services.packing') },
    ];

    return (
        <form onSubmit={handleSubmit} className="bg-card p-6 md:p-10 rounded-2xl shadow-xl space-y-10 border border-border transition-colors duration-300">

            {/* Step 1: Basic Info */}
            <section className="space-y-6">
                <h3 className="text-xl font-bold text-foreground border-b border-border pb-2">{t('step1')}</h3>
                <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer text-foreground">
                        <input type="radio" name="moveType" value="privat" defaultChecked className="w-5 h-5 accent-[#D7A33D]" />
                        <span className="text-lg">{t('privateMove')}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-foreground">
                        <input type="radio" name="moveType" value="firma" className="w-5 h-5 accent-[#D7A33D]" />
                        <span className="text-lg">{t('companyMove')}</span>
                    </label>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    {SERVICES.map(s => (
                        <label key={s.id} className="flex items-center gap-2 p-3 border border-border rounded-lg hover:bg-navy-surface cursor-pointer text-foreground transition-colors">
                            <input type="checkbox" name="services" value={s.id} className="w-5 h-5 rounded accent-[#D7A33D]" />
                            <span>{s.label}</span>
                        </label>
                    ))}
                </div>
            </section>

            {/* Step 2: Addresses */}
            <section className="space-y-6">
                <h3 className="text-xl font-bold text-foreground border-b border-border pb-2">{t('step2')}</h3>
                <div className="grid md:grid-cols-2 gap-8">
                    {/* From */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-foreground">{t('addressFrom')}</h4>
                        <SplitAddressAutocomplete
                            nameStreet="addressFromStreet"
                            nameCity="addressFromCity"
                            placeholderStreet="Straße und Hausnummer"
                            placeholderCity="PLZ und Ort"
                            required
                        />
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label className="text-xs text-muted-foreground block mb-1">{t('floor')}</label>
                                <input type="number" name="floorsFrom" defaultValue={0} min={0} className="w-full p-2 border border-border rounded bg-navy-surface text-foreground" />
                            </div>
                            <div className="w-1/2 flex items-center pt-5">
                                <label className="flex items-center gap-2 cursor-pointer text-foreground">
                                    <input type="checkbox" name="elevatorFrom" className="h-4 w-4 accent-[#D7A33D]" />
                                    <span>{t('elevator')}</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* To */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gold">{t('addressTo')}</h4>
                        <SplitAddressAutocomplete
                            nameStreet="addressToStreet"
                            nameCity="addressToCity"
                            placeholderStreet="Straße und Hausnummer"
                            placeholderCity="PLZ und Ort"
                            required
                        />
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label className="text-xs text-muted-foreground block mb-1">{t('floor')}</label>
                                <input type="number" name="floorsTo" defaultValue={0} min={0} className="w-full p-2 border border-border rounded bg-navy-surface text-foreground" />
                            </div>
                            <div className="w-1/2 flex items-center pt-5">
                                <label className="flex items-center gap-2 cursor-pointer text-foreground">
                                    <input type="checkbox" name="elevatorTo" className="h-4 w-4 accent-[#D7A33D]" />
                                    <span>{t('elevator')}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer text-foreground">
                        <input type="checkbox" name="parking" className="w-5 h-5 accent-[#D7A33D]" />
                        <span>{t('parking')}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-foreground">
                        <input type="checkbox" name="assembly" className="w-5 h-5 accent-[#D7A33D]" />
                        <span>{t('assembly')}</span>
                    </label>
                </div>

                {/* Cartons */}
                <div className="pt-4 border-t border-border mt-4">
                    <h4 className="font-semibold text-foreground mb-4">Umzugskartons vermieten oder kaufen</h4>
                    <div className={`p-4 border rounded-lg transition ${items.cartons.active ? 'border-gold bg-navy-surface' : 'bg-card border-border'}`}>
                        <label className="flex items-center gap-3 cursor-pointer text-foreground">
                            <input type="checkbox" checked={items.cartons.active} onChange={() => toggleItem('cartons')} className="w-5 h-5 accent-[#D7A33D]" />
                            <span className="font-semibold">{t('cartons') || 'Umzugskartons'}</span>
                        </label>
                        {items.cartons.active && (
                            <div className="mt-2 ml-8 flex flex-wrap gap-4 items-center text-foreground">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => updateItem('cartons', { qty: Math.max(1, items.cartons.qty - 1) })}
                                        className="w-10 h-10 rounded-full bg-muted hover:bg-gold hover:text-gold-foreground flex items-center justify-center text-lg font-bold transition"
                                    >
                                        −
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        value={items.cartons.qty}
                                        onChange={(e) => updateItem('cartons', { qty: Math.max(1, Number(e.target.value)) })}
                                        className="w-20 p-2 text-center border border-border rounded-lg bg-card text-foreground font-bold text-lg"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => updateItem('cartons', { qty: items.cartons.qty + 1 })}
                                        className="w-10 h-10 rounded-full bg-muted hover:bg-gold hover:text-gold-foreground flex items-center justify-center text-lg font-bold transition"
                                    >
                                        +
                                    </button>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    (ca. {items.cartons.qty} Stück)
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Auflistung des Umzugsguts (Möbelliste) */}
                <div className="pt-6 border-t border-border mt-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                            <h4 className="font-bold text-foreground text-base flex items-center gap-2">
                                <Armchair size={18} className="text-gold" />
                                Auflistung des Umzugsguts (Möbelliste)
                            </h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Klicken Sie auf die Schnellauswahl oder tragen Sie Ihre Möbel und Gegenstände ein:
                            </p>
                        </div>
                        {inventoryText && (
                            <button
                                type="button"
                                onClick={() => setInventoryText('')}
                                className="text-xs text-red-500 hover:text-red-700 self-start sm:self-auto font-medium hover:underline"
                            >
                                Liste leeren
                            </button>
                        )}
                    </div>

                    {/* Quick-Click Chips */}
                    <div className="flex flex-wrap gap-2 mb-3">
                        {FURNITURE_CHIPS.map((item) => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => handleAddChip(item)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-navy-surface hover:bg-gold text-foreground hover:text-gold-foreground border border-border transition-all active:scale-95 shadow-sm"
                            >
                                <Plus size={13} className="text-gold group-hover:text-gold-foreground" />
                                {item}
                            </button>
                        ))}
                    </div>

                    {/* Textarea */}
                    <textarea
                        name="inventoryText"
                        value={inventoryText}
                        onChange={(e) => setInventoryText(e.target.value)}
                        rows={4}
                        placeholder="Ihre Möbelliste (z.B. 1x Bett, 1x Kleiderschrank, 1x Sofa, 1x Esstisch mit 4 Stühlen, 1x Waschmaschine, 1x Herd, 1x Schreibtisch...)"
                        className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground text-sm font-sans"
                    />
                </div>
            </section>

            {/* Step 3: Date */}
            <section className="space-y-4">
                <h3 className="text-xl font-bold text-foreground border-b border-border pb-2">3. Wunschtermin</h3>
                <div className="flex flex-col md:flex-row gap-4">
                    <input type="datetime-local" name="date" className="p-3 border border-border rounded-lg md:w-1/2 focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground" />
                </div>
            </section>

            {/* Step 4: Contact */}
            <section className="space-y-6">
                <h3 className="text-xl font-bold text-foreground border-b border-border pb-2">4. Kontaktdaten</h3>
                <div className="grid md:grid-cols-2 gap-4">
                    <input required name="firstName" placeholder={t('firstName')} className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                    <input required name="lastName" placeholder={t('lastName')} className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <input required name="email" type="email" placeholder={t('email')} className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                    <input required name="phone" type="tel" placeholder={t('phone')} className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                </div>
                <textarea name="message" placeholder={t('msgPlaceholder')} className="w-full p-3 border border-border rounded-lg h-32 focus:ring-2 focus:ring-gold outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground"></textarea>
            </section>

            <button
                disabled={loading}
                type="submit"
                className="w-full bg-gold hover:bg-gold-hover text-gold-foreground text-lg font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
                {loading ? (
                    <Loader2 className="animate-spin" size={24} />
                ) : (
                    <>
                        <MessageCircle size={24} />
                        <span>Jetzt Angebot anfordern & per WhatsApp senden</span>
                    </>
                )}
            </button>

        </form>
    );
}
