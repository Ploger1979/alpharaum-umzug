'use client';

import { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { ArrowLeft, CheckCircle2, Printer, Download, Loader2, Save, Trash2, Mail, MessageCircle, Plus, Truck, Link2, AlertTriangle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from 'next/navigation';
import AddressAutocomplete from './AddressAutocomplete';
import { formatGermanAddress } from '@/lib/address-formatter';
import { BRAND } from '@/lib/brand';
import { downloadElementAsA4Pdf } from '@/lib/pdf-export';

const defaultServices = [
    { name: 'Umzugskartons', included: true },
    { name: 'Kleiderboxen', included: true },
    { name: 'Einpackservice', included: false },
    { name: 'Auspackservice', included: false },
    { name: 'Möbelabbau', included: true },
    { name: 'Möbelaufbau', included: true },
    { name: 'Lampendemontage', included: false },
    { name: 'Lampenmontage', included: false },
    { name: 'Transport', included: true },
    { name: 'Platzierung der Möbel am Zielort', included: true }
];

export default function OfferGenerator() {
    const locale = useLocale();
    const searchParams = useSearchParams();
    const requestId = searchParams.get('request_id');

    // States
    const [customerName, setCustomerName] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [customerCity, setCustomerCity] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');

    const COMPANY_TAX_ID = BRAND.taxId;

    // Route & Move Details
    const [fromAddress, setFromAddress] = useState('');
    const [toAddress, setToAddress] = useState('');
    const [floorFrom, setFloorFrom] = useState('');
    const [floorTo, setFloorTo] = useState('');
    const [elevatorFrom, setElevatorFrom] = useState(false);
    const [elevatorTo, setElevatorTo] = useState(false);
    const [distance, setDistance] = useState('');
    const [moveDate, setMoveDate] = useState('');
    
    const [offerDate, setOfferDate] = useState(new Date().toISOString().split('T')[0]);
    
    const validUntilDate = new Date();
    validUntilDate.setDate(validUntilDate.getDate() + 14);
    const [validUntil, setValidUntil] = useState(validUntilDate.toISOString().split('T')[0]);
    
    const [offerNr, setOfferNr] = useState('');
    const [offerId, setOfferId] = useState('');
    const [acceptToken, setAcceptToken] = useState('');
    const [viewingType, setViewingType] = useState('besichtigung_vor_ort');
    const [greetingText, setGreetingText] = useState(`Sehr geehrte Damen und Herren,\n\nvielen Dank für Ihr Vertrauen in ${BRAND.name}. Basierend auf unseren Besprechungen erhalten Sie hiermit Ihr persönliches Umzugsangebot.`);

    const [includedServices, setIncludedServices] = useState(defaultServices);

    const [inventoryList, setInventoryList] = useState([
        'Schrank', 'Bett', 'Tisch', 'Sofa', 'Waschmaschine', 'Trockner', 'Kühlschrank', 'Kartons', 'Küche optional'
    ]);
    const [newInventoryItem, setNewInventoryItem] = useState('');

    const [fixedPrice, setFixedPrice] = useState(0);
    const [taxMode, setTaxMode] = useState('inkl_mwst');

    const [legalNote, setLegalNote] = useState('Dieses Angebot ist freibleibend und wird erst nach schriftlicher Auftragsbestätigung verbindlich.');
    const [changeCondition, setChangeCondition] = useState('Preisänderungen sind möglich, falls sich Leistungsumfang, Umzugsgut oder Rahmenbedingungen nachträglich ändern.');

    const [toast, setToast] = useState<{ type: 'success' | 'warning' | 'error'; text: string } | null>(null);
    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [showEmailConfirm, setShowEmailConfirm] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const showToast = (type: 'success' | 'warning' | 'error', text: string, duration = 3800) => {
        setToast({ type, text });
        setTimeout(() => {
            setToast((prev) => (prev?.text === text ? null : prev));
        }, duration);
    };

    // Initial Load
    useEffect(() => {
        async function loadRequestData(id: string) {
            try {
                // First check if offer already exists
                const offRes = await fetch(`/api/offers/request/${id}`);
                const offData = await offRes.ok ? await offRes.json() : { success: false };
                
                if (offData.success && offData.offer) {
                    const off = offData.offer;
                    setOfferId(off._id);
                    setAcceptToken(off.acceptToken || '');
                    setCustomerName(off.customerName || '');
                    setCustomerAddress(off.customerAddress || '');
                    setCustomerCity(off.customerCity || '');
                    setCustomerPhone(off.customerPhone || '');
                    setCustomerEmail(off.customerEmail || '');

                    setFromAddress(off.fromAddress || '');
                    setToAddress(off.toAddress || '');
                    setFloorFrom(off.floorFrom || '');
                    setFloorTo(off.floorTo || '');
                    setElevatorFrom(off.elevatorFrom || false);
                    setElevatorTo(off.elevatorTo || false);
                    setDistance(off.distance || '');
                    setMoveDate(off.moveDate || '');

                    setOfferDate(new Date(off.offerDate).toISOString().split('T')[0]);
                    setValidUntil(new Date(off.validUntil).toISOString().split('T')[0]);
                    setOfferNr(off.offerNr);
                    setViewingType(off.viewingType || 'besichtigung_vor_ort');
                    setGreetingText(off.greetingText || '');
                    if (off.includedServices?.length > 0) {
                        setIncludedServices(defaultServices.map(ds => ({
                            name: ds.name,
                            included: off.includedServices.includes(ds.name)
                        })));
                    }
                    if (off.inventoryList?.length > 0) setInventoryList(off.inventoryList);
                    if (off.pricing) {
                        setFixedPrice(off.pricing.fixedPrice || 0);
                        setTaxMode(off.pricing.taxMode || 'inkl_mwst');
                    }
                    setLegalNote(off.legalNote);
                    setChangeCondition(off.changeCondition);
                    return;
                }

                // Load Request details if no offer exists
                const reqRes = await fetch(`/api/requests/${id}`);
                const reqData = await reqRes.ok ? await reqRes.json() : { success: false };
                
                if (reqData.success && reqData.request) {
                    const r = reqData.request;
                    setCustomerName(`${r.customer.firstName} ${r.customer.lastName}`);
                    const formattedAddress = formatGermanAddress(r.addresses.from || '');
                    const addrParts = formattedAddress.split('\n');
                    setCustomerAddress(addrParts[0] || '');
                    setCustomerCity(addrParts[1] || '');
                    setCustomerPhone(r.customer.phone || '');
                    setCustomerEmail(r.customer.email || '');

                    setFromAddress(formatGermanAddress(r.addresses?.from || ''));
                    setToAddress(formatGermanAddress(r.addresses?.to || ''));
                    setFloorFrom(r.details?.floorsFrom ? String(r.details.floorsFrom) : '');
                    setFloorTo(r.details?.floorsTo ? String(r.details.floorsTo) : '');
                    setElevatorFrom(r.details?.elevatorFrom || false);
                    setElevatorTo(r.details?.elevatorTo || false);
                    if (r.details?.date) {
                        setMoveDate(new Date(r.details.date).toISOString().split('T')[0]);
                    }
                    if (r.inventoryText) {
                        const parsedItems = r.inventoryText
                            .split('\n')
                            .map((line: string) => line.replace(/^[•\-\*]\s*/, '').trim())
                            .filter(Boolean);
                        if (parsedItems.length > 0) {
                            setInventoryList(parsedItems);
                        }
                    }
                }
            } catch (error) {
                console.error('Error loading request data', error);
            }
        }

        if (requestId) {
            loadRequestData(requestId);
        }
    }, [requestId]);

    const toggleService = (index: number) => {
        const newServices = [...includedServices];
        newServices[index].included = !newServices[index].included;
        setIncludedServices(newServices);
    };

    const addInventoryItem = () => {
        if (newInventoryItem.trim()) {
            setInventoryList([...inventoryList, newInventoryItem.trim()]);
            setNewInventoryItem('');
        }
    };

    const removeInventoryItem = (index: number) => {
        setInventoryList(inventoryList.filter((_, i) => i !== index));
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = async () => {
        setIsGeneratingPdf(true);
        try {
            const safeNr = (offerNr || 'Angebot').replace(/[^a-zA-Z0-9_-]/g, '_');
            await downloadElementAsA4Pdf('offer-paper', `Angebot_${safeNr}.pdf`);
        } catch (err) {
            console.error('Offer PDF error:', err);
            showToast('error', 'PDF konnte nicht erstellt werden. Bitte erneut versuchen.');
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    const handleSave = async () => {
        const missing: string[] = [];
        if (!customerName.trim()) missing.push('Name des Kunden');
        if (!validUntil) missing.push('Gültig bis');
        if (!Number.isFinite(Number(fixedPrice)) || Number(fixedPrice) <= 0) {
            missing.push('Festpreis (über 0 €)');
        }

        if (missing.length > 0) {
            showToast(
                'error',
                `Bitte füllen Sie die erforderlichen Felder aus: ${missing.join(', ')}.`,
                5000
            );
            return;
        }

        try {
            const activeServices = includedServices.filter(s => s.included).map(s => s.name);
            const payload = {
                requestId: requestId || 'manual',
                offerDate,
                validUntil,
                customerName: customerName.trim(),
                customerAddress,
                customerCity,
                customerPhone,
                customerEmail,
                fromAddress,
                toAddress,
                floorFrom,
                floorTo,
                elevatorFrom,
                elevatorTo,
                distance,
                moveDate,
                companyTaxId: COMPANY_TAX_ID,
                viewingType,
                greetingText,
                includedServices: activeServices,
                inventoryList,
                pricing: { fixedPrice: Number(fixedPrice), taxMode },
                legalNote,
                changeCondition
            };

            const res = await fetch('/api/offers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                const savedNr = data.newOfferNr || offerNr;
                setOfferNr(savedNr);
                setOfferId(data.offer?._id || '');
                if (data.acceptToken || data.offer?.acceptToken) {
                    setAcceptToken(data.acceptToken || data.offer.acceptToken);
                }
                showToast(
                    'success',
                    savedNr
                        ? `Angebot ${savedNr} erfolgreich gespeichert!`
                        : 'Angebot erfolgreich gespeichert!'
                );
            } else {
                showToast('error', data.error || 'Das Angebot konnte nicht gespeichert werden.', 5000);
            }
        } catch (error) {
            console.error('Error saving offer', error);
            showToast('error', 'Verbindungsfehler beim Speichern. Bitte erneut versuchen.', 5000);
        }
    };

    const getSubtitle = () => {
        switch(viewingType) {
            case 'besichtigung_vor_ort': return 'Festpreisangebot nach Besichtigung vor Ort';
            case 'online_besichtigung': return 'Festpreisangebot nach Online-Besichtigung';
            case 'telefonische_beratung': return 'Festpreisangebot nach telefonischer Beratung';
            default: return 'Festpreisangebot nach Besichtigung';
        }
    };

    const buildPublicOfferUrl = (useCurrentOrigin = false) => {
        const base =
            useCurrentOrigin && typeof window !== 'undefined'
                ? window.location.origin
                : BRAND.websiteUrl;
        const tokenQuery = acceptToken ? `?token=${encodeURIComponent(acceptToken)}` : '';
        return `${base}/${locale}/angebot/${offerId}${tokenQuery}`;
    };

    const handleCopySignLink = async () => {
        if (!offerId) {
            showToast('warning', 'Bitte speichern Sie das Angebot zuerst, um den Signatur-Link zu erstellen.');
            return;
        }
        const url = buildPublicOfferUrl(true);
        try {
            await navigator.clipboard.writeText(url);
            showToast('success', 'Signatur-Link kopiert! Sie können ihn jetzt im Browser oder am Handy testen.', 4000);
        } catch {
            window.open(url, '_blank');
        }
    };

    const handleWhatsAppShare = () => {
        if (!offerId) {
            showToast('warning', 'Bitte speichern Sie das Angebot zuerst, bevor Sie es per WhatsApp teilen.');
            return;
        }
        
        const publicLink = buildPublicOfferUrl(false);
        const msg = `Guten Tag ${customerName},\n\nvielen Dank für Ihr Vertrauen. Hier ist Ihr persönliches Festpreis-Umzugsangebot (Nr. ${offerNr}).\nSie können es unter folgendem Link sicher online ansehen, als PDF speichern und direkt digital annehmen:\n${publicLink}\n\nBei Fragen stehen wir Ihnen gerne zur Verfügung!\n\nIhr Team von ${BRAND.name}`;
        
        let targetPhone = customerPhone.replace(/[^0-9+]/g, '');
        if (targetPhone.startsWith('0')) {
            targetPhone = '+49' + targetPhone.substring(1);
        }
        
        const waLink = `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`;
        window.open(waLink, '_blank');
    };

    const handleEmailShare = () => {
        if (!offerId) {
            showToast('warning', 'Bitte speichern Sie das Angebot zuerst, bevor Sie es per E-Mail senden.');
            return;
        }
        if (!customerEmail.trim()) {
            showToast('warning', 'Bitte geben Sie eine gültige E-Mail-Adresse für den Kunden ein.');
            return;
        }

        setShowEmailConfirm(true);
    };

    const executeEmailShare = async () => {
        setShowEmailConfirm(false);
        setIsSendingEmail(true);
        try {
            const res = await fetch('/api/offers/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ offerId, email: customerEmail })
            });
            const data = await res.json();
            if (data.success) {
                showToast(
                    'success',
                    data.preview
                        ? data.message || 'Vorschau-Modus (Demo): E-Mail-Versand nur simuliert.'
                        : 'Angebot erfolgreich per E-Mail gesendet!'
                );
            } else {
                showToast('error', data.error || 'E-Mail konnte nicht gesendet werden.', 5000);
            }
        } catch (error) {
            showToast('error', 'Ein Fehler ist beim E-Mail-Versand aufgetreten.', 5000);
        }
        setIsSendingEmail(false);
    };

    if (!mounted) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a] p-8 flex items-center justify-center text-sm text-muted-foreground">
                Angebots-Editor wird geladen …
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a] p-4 font-sans print:p-0 print:bg-white text-gray-900 dark:text-white transition-colors duration-300">
            {toast && (
                <div
                    role="alert"
                    className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[calc(100%-2rem)] sm:w-auto px-5 py-3.5 rounded-2xl shadow-2xl border font-bold text-sm flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4 print:hidden ${
                        toast.type === 'success'
                            ? 'bg-[#07261C] text-[#F5D77F] border-[#D4AF37]/60'
                            : toast.type === 'warning'
                            ? 'bg-amber-600 text-white border-amber-400'
                            : 'bg-red-600 text-white border-red-400'
                    }`}
                >
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-[#34D399] shrink-0" />
                    ) : toast.type === 'warning' ? (
                        <AlertTriangle size={18} className="text-amber-100 shrink-0" />
                    ) : (
                        <AlertCircle size={18} className="text-red-100 shrink-0" />
                    )}
                    <span>{toast.text}</span>
                </div>
            )}

            {/* Modern Email Confirmation Modal */}
            {showEmailConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm print:hidden animate-in fade-in">
                    <div className="bg-white dark:bg-[#1e293b] p-6 rounded-2xl shadow-2xl max-w-md w-full mx-4 border border-gray-100 dark:border-gray-700 animate-in zoom-in-95">
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 mb-4 mx-auto">
                            <Mail className="text-blue-600 dark:text-blue-400" size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">Angebot per E-Mail senden</h3>
                        <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                            Möchten Sie das Angebot <strong className="text-gray-900 dark:text-white">{offerNr}</strong> jetzt an die E-Mail-Adresse <strong className="text-blue-600 dark:text-blue-400">{customerEmail}</strong> senden?
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowEmailConfirm(false)}
                                className="flex-1 py-2.5 rounded-xl font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                            >
                                Abbrechen
                            </button>
                            <button
                                onClick={executeEmailShare}
                                className="flex-1 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-lg shadow-blue-600/30"
                            >
                                Jetzt Senden
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header / Navigation */}
            <div className="max-w-7xl mx-auto mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 print:hidden">
                <h1 className="text-2xl font-bold text-foreground dark:text-gold flex items-center gap-2">
                    <Printer className="text-gold" />
                    Umzugsangebot erstellen
                </h1>
                <div className="flex flex-wrap justify-center gap-3 w-full sm:w-auto">
                    {/* Back to Dashboard Button for Admins */}
                    <Link
                        href={`/${locale}/admin/requests`}
                        className="px-4 py-2 bg-card text-foreground hover:bg-muted rounded-xl flex items-center gap-2 transition-all duration-300 font-bold shadow-sm border border-border hover:border-gold/40 transform hover:-translate-y-0.5 active:translate-y-0"
                        title="Zurück zum Dashboard"
                    >
                        <ArrowLeft size={18} className="text-gold" />
                        <span>Zurück</span>
                    </Link>
                    
                    {/* Action Buttons */}
                    <button
                        onClick={handleCopySignLink}
                        className="px-4 py-2 bg-[#07261C] hover:bg-[#0F3D32] text-[#F5D77F] font-bold rounded-xl shadow-md hover:shadow-lg flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                        title="Online-Annahme-Link mit Signatur kopieren"
                    >
                        <Link2 size={17} />
                        <span className="hidden sm:inline">Signatur-Link</span>
                    </button>
                    <button
                        onClick={handleWhatsAppShare}
                        className="px-4 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold rounded-xl shadow-md hover:shadow-lg flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                        title="Teilen via WhatsApp"
                    >
                        <MessageCircle size={18} />
                        <span className="hidden sm:inline">WhatsApp</span>
                    </button>
                    <button
                        onClick={handleEmailShare}
                        disabled={isSendingEmail}
                        className={`px-4 py-2 bg-card dark:bg-[#13221C] hover:bg-muted text-foreground border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 ${isSendingEmail ? 'opacity-60 cursor-not-allowed' : ''}`}
                        title="Teilen via E-Mail"
                    >
                        <Mail size={18} className="text-gold" />
                        <span className="hidden sm:inline">E-Mail</span>
                        {isSendingEmail && <span className="text-xs">...</span>}
                    </button>
                    
                    <button
                        onClick={handleSave}
                        className="px-5 py-2 bg-card dark:bg-[#13221C] hover:bg-muted text-foreground border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <Save size={18} className="text-gold" />
                        <span className="hidden sm:inline">Speichern</span>
                    </button>
                    {requestId && (
                        <Link
                            href={`/${locale}/invoice?request_id=${encodeURIComponent(requestId)}`}
                            className="px-4 py-2 bg-[#0F3D32] hover:bg-[#145042] text-white font-bold rounded-xl shadow-sm hover:shadow-md border border-[#E5B842]/50 flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                            title="Kunde hat zugesagt? Direkt als Rechnung öffnen (für PDF & Lexware Office)"
                        >
                            <CheckCircle2 size={17} className="text-[#34D399]" />
                            <span className="hidden sm:inline">Als Rechnung öffnen →</span>
                        </Link>
                    )}
                    <button
                        onClick={handleDownloadPdf}
                        disabled={isGeneratingPdf}
                        className="px-5 py-2 bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 text-[#08110D] font-black rounded-xl shadow-md hover:shadow-lg shadow-[#D7A33D]/20 flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                        title="Angebot als sauberes A4-PDF herunterladen"
                    >
                        {isGeneratingPdf ? (
                            <Loader2 size={18} className="animate-spin text-[#08110D]" />
                        ) : (
                            <Download size={18} className="text-[#08110D]" />
                        )}
                        <span className="hidden sm:inline">PDF herunterladen</span>
                        <span className="sm:hidden">PDF</span>
                    </button>
                    <button
                        onClick={handlePrint}
                        className="px-3.5 py-2 bg-card dark:bg-[#13221C] hover:bg-muted text-foreground border border-border hover:border-gold/40 font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition"
                        title="Drucken"
                    >
                        <Printer size={17} className="text-gold" />
                    </button>
                </div>
            </div>

            {/* Split View Container */}
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 lg:gap-12 print:block print:max-w-none">
                
                {/* 1. CONTROL PANEL (Left Sidebar) */}
                <div className="w-full lg:w-[45%] flex flex-col gap-6 print:hidden">

                <div className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-3 p-4 bg-muted/60 dark:bg-[#0B1411] rounded-xl border border-border dark:border-[#233B31] transition-colors">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Basisdaten</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Angebotsdatum</label>
                                <input type="date" value={offerDate} onChange={e => setOfferDate(e.target.value)} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                            </div>
                            <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Gültig bis</label>
                                <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Besichtigungsart</label>
                                <select value={viewingType} onChange={e => setViewingType(e.target.value)} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold transition-colors">
                                    <option value="besichtigung_vor_ort">Besichtigung vor Ort</option>
                                    <option value="online_besichtigung">Online-Besichtigung</option>
                                    <option value="telefonische_beratung">Telefonische Beratung</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Geplanter Umzugstermin</label>
                                <input type="date" value={moveDate} onChange={e => setMoveDate(e.target.value)} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                            </div>
                        </div>
                    </div>

                    {/* Customer Info */}
                    <div className="space-y-3 p-4 bg-muted/60 dark:bg-[#0B1411] rounded-xl border border-border dark:border-[#233B31] transition-colors">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Kunde (Rechnungsadresse)</h3>
                        <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Name des Kunden" className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                        <AddressAutocomplete 
                            placeholder="Straße und Hausnummer" 
                            value={customerAddress} 
                            onChange={(val: string) => {
                                if (val.includes('\n')) {
                                    const parts = val.split('\n');
                                    setCustomerAddress(parts[0]);
                                    setCustomerCity(parts[1] || '');
                                } else {
                                    setCustomerAddress(val);
                                }
                            }} 
                            rows={1} 
                            className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" 
                        />
                        <input type="text" value={customerCity} onChange={e => setCustomerCity(e.target.value)} placeholder="PLZ und Ort" className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                        <div className="grid grid-cols-2 gap-3">
                            <input type="text" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Telefon" className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                            <input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} placeholder="E-Mail" className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors" />
                        </div>
                    </div>

                    {/* Move Route & Details */}
                    <div className="space-y-3 p-4 bg-background rounded-lg border border-border">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                            <Truck size={16} className="text-gold" /> Umzugsdaten / Route (Von → Nach)
                        </h3>
                        
                        {/* Beladeadresse (Von) */}
                        <div className="space-y-2 border-l-2 border-[#0B2742] dark:border-gold pl-3">
                            <label className="text-xs font-semibold text-foreground block">Auszug (Beladeadresse)</label>
                            <AddressAutocomplete 
                                placeholder="Adresse Beladeort..." 
                                value={fromAddress} 
                                onChange={(val: string) => setFromAddress(val)} 
                                rows={1} 
                                className="w-full bg-card border border-border rounded p-2 text-sm text-foreground focus:outline-none" 
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input type="text" value={floorFrom} onChange={e => setFloorFrom(e.target.value)} placeholder="Etage (z.B. 2. OG)" className="bg-card border border-border rounded p-2 text-xs text-foreground focus:outline-none" />
                                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                                    <input type="checkbox" checked={elevatorFrom} onChange={e => setElevatorFrom(e.target.checked)} className="w-4 h-4 accent-[#D7A33D] rounded" />
                                    Aufzug vorhanden
                                </label>
                            </div>
                        </div>

                        {/* Entladeadresse (Nach) */}
                        <div className="space-y-2 border-l-2 border-gold pl-3 pt-2">
                            <label className="text-xs font-semibold text-foreground block">Einzug (Entladeadresse)</label>
                            <AddressAutocomplete 
                                placeholder="Adresse Entladeort..." 
                                value={toAddress} 
                                onChange={(val: string) => setToAddress(val)} 
                                rows={1} 
                                className="w-full bg-card border border-border rounded p-2 text-sm text-foreground focus:outline-none" 
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input type="text" value={floorTo} onChange={e => setFloorTo(e.target.value)} placeholder="Etage (z.B. 1. OG)" className="bg-card border border-border rounded p-2 text-xs text-foreground focus:outline-none" />
                                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                                    <input type="checkbox" checked={elevatorTo} onChange={e => setElevatorTo(e.target.checked)} className="w-4 h-4 accent-[#D7A33D] rounded" />
                                    Aufzug vorhanden
                                </label>
                            </div>
                        </div>

                        {/* Entfernung / Strecke */}
                        <div className="pt-2 border-t border-border">
                            <label className="text-xs font-semibold text-foreground block mb-1">Fahrstrecke / Entfernung (ca. km)</label>
                            <input 
                                type="text" 
                                value={distance} 
                                onChange={e => setDistance(e.target.value)} 
                                placeholder="z.B. ca. 35 km" 
                                className="w-full bg-card border border-border rounded p-2 text-xs text-foreground focus:outline-none" 
                            />
                        </div>
                    </div>

                    {/* Texts */}
                    <div className="space-y-3 p-4 bg-background rounded-lg border border-border">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Texte</h3>
                        <textarea value={greetingText} onChange={e => setGreetingText(e.target.value)} placeholder="Begrüßungstext" rows={3} className="w-full bg-card border border-border rounded p-2 text-sm text-foreground focus:outline-none" />
                    </div>

                    {/* Services */}
                    <div className="space-y-3 p-4 bg-background rounded-lg border border-border">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Inkludierte Leistungen</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {includedServices.map((service, idx) => (
                                <label key={idx} className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                                    <input type="checkbox" checked={service.included} onChange={() => toggleService(idx)} className="w-4 h-4 accent-[#D7A33D] rounded focus:ring-gold" />
                                    {service.name}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Inventory */}
                    <div className="space-y-3 p-4 bg-background rounded-lg border border-border">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Inventarliste</h3>
                        <div className="flex flex-wrap gap-2">
                            {inventoryList.map((item, idx) => (
                                <div key={idx} className="bg-card border border-border px-2 py-1 rounded text-sm flex items-center gap-2 text-foreground">
                                    {item}
                                    <button onClick={() => removeInventoryItem(idx)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input type="text" value={newInventoryItem} onChange={e => setNewInventoryItem(e.target.value)} onKeyPress={e => e.key === 'Enter' && addInventoryItem()} placeholder="Neues Element..." className="flex-1 bg-card border border-border rounded p-1 text-sm focus:outline-none text-foreground" />
                            <button onClick={addInventoryItem} className="bg-gold text-gold-foreground px-2 rounded"><Plus size={16}/></button>
                        </div>
                    </div>

                    {/* Pricing */}
                    <div className="space-y-4 p-4 bg-background rounded-lg border border-border">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Preise & Optionen</h3>
                        
                        <div className="space-y-2 border-l-2 border-gold pl-3 mb-4">
                            <h4 className="text-sm font-semibold text-foreground">Festpreis</h4>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Preis (€):</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="z. B. 890"
                                    value={fixedPrice === 0 ? '' : fixedPrice}
                                    onChange={(e) => setFixedPrice(e.target.value === '' ? 0 : Number(e.target.value))}
                                    className="w-40 bg-card border border-border rounded p-2 text-sm text-foreground font-bold"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs text-muted-foreground mb-1 block">MwSt-Modus</label>
                            <select value={taxMode} onChange={e => setTaxMode(e.target.value)} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold transition-colors">
                                <option value="inkl_mwst">inkl. MwSt.</option>
                                <option value="zzgl_mwst">zzgl. MwSt.</option>
                            </select>
                        </div>
                    </div>

                    {/* Legal */}
                    <div className="space-y-3 p-4 bg-muted/60 dark:bg-[#0B1411] rounded-xl border border-border dark:border-[#233B31] transition-colors">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">Hinweise & Bedingungen</h3>
                        <textarea value={legalNote} onChange={e => setLegalNote(e.target.value)} rows={2} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold transition-colors" />
                        <textarea value={changeCondition} onChange={e => setChangeCondition(e.target.value)} rows={2} className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-gold transition-colors" />
                    </div>

                    </div>

                </div>

                {/* 2. LIVE PREVIEW (The Paper) */}
                <div className="relative w-full lg:w-[55%] flex justify-center print:block">
                    {/* Floating Mobile Action Buttons */}
                    <div className="lg:hidden fixed bottom-6 right-6 z-50 print:hidden flex flex-col gap-3">
                        <button 
                            onClick={handleWhatsAppShare} 
                            className="bg-[#25D366] p-4 rounded-full shadow-2xl flex items-center justify-center text-white transform hover:scale-110 active:scale-95 transition-all"
                            title="Teilen via WhatsApp"
                        >
                            <MessageCircle size={24} />
                        </button>
                        <button 
                            onClick={handleEmailShare} 
                            disabled={isSendingEmail}
                            className="bg-card dark:bg-[#13221C] border-2 border-gold/50 p-4 rounded-full shadow-xl flex items-center justify-center text-foreground transform hover:scale-110 active:scale-95 transition-all disabled:opacity-60"
                            title="Teilen via E-Mail"
                        >
                            <Mail size={24} className="text-gold" />
                        </button>
                        <button 
                            onClick={handlePrint} 
                            className="bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] p-4 rounded-full shadow-2xl flex items-center justify-center text-[#08110D] font-bold transform hover:scale-110 active:scale-95 transition-all"
                            title="Drucken / PDF"
                        >
                            <Printer size={24} />
                        </button>
                        <button 
                            onClick={handleSave} 
                            className="bg-card dark:bg-[#13221C] border-2 border-gold/50 p-4 rounded-full shadow-xl flex items-center justify-center text-foreground transform hover:scale-110 active:scale-95 transition-all"
                            title="Speichern"
                        >
                            <Save size={24} className="text-gold" />
                        </button>
                    </div>

                    {/* Responsive Zoom Style for Preview */}
                <style dangerouslySetInnerHTML={{ __html: `
                    .a4-paper { zoom: 1; }
                    @media (max-width: 1536px) { .a4-paper { zoom: 0.85; } }
                    @media (max-width: 1280px) { .a4-paper { zoom: 0.65; } }
                    @media (max-width: 1024px) { .a4-paper { zoom: 0.9; } }
                    @media (max-width: 768px) { .a4-paper { zoom: 0.75; } }
                    @media (max-width: 640px) { .a4-paper { zoom: 0.55; } }
                    @media (max-width: 480px) { .a4-paper { zoom: 0.45; } }
                    @media print { 
                        @page { margin: 0; size: A4; }
                        body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        .a4-paper { zoom: 0.93 !important; height: auto !important; min-height: auto !important; overflow: visible !important; } 
                    }
                ` }} />

                <div
                    id="offer-paper"
                    className="a4-paper bg-white text-black shadow-2xl print:shadow-none print:m-0 relative overflow-hidden print:overflow-visible"
                    style={{
                        width: '210mm',
                        minHeight: 'auto',
                        fontFamily: 'Arial, sans-serif'
                    }}
                >
                    {/* Print-specific padding injected via nested style */}
                    <style dangerouslySetInnerHTML={{ __html: `
                        #offer-paper { padding: 40px; }
                        @media print {
                            #offer-paper { padding: 10mm 10mm !important; }
                            .avoid-break-inside { page-break-inside: avoid; break-inside: avoid; }
                        }
                    `}} />
                    
                    {/* WATERMARK */}
                    <div
                        data-pdf-watermark="true"
                        className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden print:hidden"
                    >
                        <img
                            src={BRAND.logos.watermark || BRAND.logos.fullLight}
                            alt="Watermark"
                            style={{
                                width: '70%',
                                opacity: 0.065,
                                transform: 'translateY(6%)',
                            }}
                        />
                    </div>

                    {/* Wrap content in flex-col for screen (to push footer down), but block for print (for natural page breaks) */}
                    <div className="relative z-10 flex flex-col h-full print:block">
                        {/* Header: Logo & Company */}
                        <div className="relative flex justify-between items-start gap-6 border-b-4 border-[#D4AF37] pb-6 mb-8 print:pb-2 print:mb-4">
                            {/* Left: Brand Logo & Company Information */}
                            <div className="flex flex-col items-start gap-2 max-w-[50%] z-10">
                                <img src={BRAND.logos.fullLight} alt={BRAND.name} className="h-16 w-auto object-contain drop-shadow-sm" />
                                <p className="text-[11px] text-[#3B5248] leading-snug mt-1">
                                    <span className="font-bold text-[#07261C]">{BRAND.tagline}</span><br />
                                    {BRAND.address.street}, {BRAND.address.postalCode} {BRAND.address.city}
                                </p>
                            </div>
                            {/* Right: Offer Meta Details */}
                            <div className="text-end shrink-0 z-10 space-y-0.5">
                                <h1 className="text-lg font-black text-[#07261C] uppercase tracking-wider mb-1.5 whitespace-nowrap">UMZUGSANGEBOT</h1>
                                <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                    <span className="text-[#5C7268]">Angebots-Nr.:</span>{' '}
                                    <span className="text-[#07261C] text-sm font-black">{offerNr || <span className="text-gray-400 italic font-normal text-xs">Wird generiert</span>}</span>
                                </p>
                                <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">Steuer-Nr.: <span className="text-[#07261C] font-semibold">{COMPANY_TAX_ID}</span></p>
                                <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                    <span className="text-[#5C7268]">Datum:</span>{' '}
                                    <span className="text-[#07261C] font-semibold">{new Date(offerDate).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span>
                                </p>
                                <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                    <span className="text-[#5C7268]">Gültig bis:</span>{' '}
                                    <span className="text-[#07261C] font-semibold">{new Date(validUntil).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span>
                                </p>
                            </div>
                        </div>

                        {/* Customer & Document Titles */}
                        <div className="mb-6 print:mb-3">
                            <h3 className="text-xs font-bold text-gray-400 uppercase mb-1 print:mb-0.5">Kundeninformation (Rechnungsadresse)</h3>
                            <div className="flex justify-between items-start bg-transparent p-4 print:p-2 rounded-lg border border-gray-100">
                                <div className="text-base font-bold text-gray-900 leading-relaxed">
                                    {customerName || 'Musterkunde Name'}<br />
                                    <span className="font-normal whitespace-pre-line text-gray-700">
                                        {customerAddress || 'Musterstraße 123'}
                                        {customerCity && <><br />{customerCity}</>}
                                    </span>
                                </div>
                                <div className="text-end text-sm text-gray-600 space-y-1">
                                    {customerPhone && <p className="whitespace-nowrap"><span className="text-gray-400 mr-2">Tel:</span> <span className="font-bold text-gray-900">{customerPhone}</span></p>}
                                    {customerEmail && <p className="whitespace-nowrap"><span className="text-gray-400 mr-2">E-Mail:</span> <span className="font-bold text-gray-900">{customerEmail}</span></p>}
                                </div>
                            </div>
                        </div>

                        {/* Umzugsdaten / Route (Von -> Nach) */}
                        <div className="border-s-4 border-[#D4AF37] p-4 print:p-2.5 mb-6 print:mb-3 rounded-e-lg bg-[#FAF8F5]">
                            <div className="flex justify-between items-center mb-2 print:mb-1 border-b border-[#07261C]/12 pb-1.5">
                                <h3 className="text-xs font-bold text-[#07261C] uppercase flex items-center gap-2">
                                    <Truck size={14} className="text-[#D4AF37]" /> Umzugsdaten / Route
                                </h3>
                                <div className="flex items-center gap-4 text-xs font-semibold text-gray-700">
                                    {moveDate && (
                                        <span>
                                            <span className="text-gray-500 font-normal">Termin: </span>
                                            <span className="text-gray-900 font-bold">{new Date(moveDate).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span>
                                        </span>
                                    )}
                                    {distance && (
                                        <span>
                                            <span className="text-gray-500 font-normal">Strecke: </span>
                                            <span className="text-gray-900 font-bold">{distance.includes('km') ? distance : `ca. ${distance} km`}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-2 print:gap-y-1 text-sm print:text-[13px] text-gray-800 pt-0.5">
                                <div className="flex flex-col border-b sm:border-b-0 border-gray-200 pb-1 sm:pb-0">
                                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Beladeadresse (Auszug):</span>
                                    <span className="font-medium whitespace-pre-line text-gray-900">{fromAddress || 'Keine Angabe'}</span>
                                    <span className="text-xs text-gray-600 mt-0.5 font-semibold">
                                        {floorFrom ? `${floorFrom}. OG` : 'EG/Erdgeschoss'} | {elevatorFrom ? 'Mit Aufzug' : 'Ohne Aufzug'}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Entladeadresse (Einzug):</span>
                                    <span className="font-medium whitespace-pre-line text-gray-900">{toAddress || 'Keine Angabe'}</span>
                                    <span className="text-xs text-gray-600 mt-0.5 font-semibold">
                                        {floorTo ? `${floorTo}. OG` : 'EG/Erdgeschoss'} | {elevatorTo ? 'Mit Aufzug' : 'Ohne Aufzug'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mb-5 print:mb-3 text-center">
                            <h2 className="text-lg font-black text-[#07261C] uppercase tracking-wide whitespace-nowrap">Ihr persönliches Umzugsangebot</h2>
                            <p className="text-[13px] text-[#B88F1D] font-bold mt-0.5">{getSubtitle()}</p>
                        </div>

                        <div className="mb-5 print:mb-3 text-[13px] text-[#1E2E27] leading-relaxed whitespace-pre-line">
                            {greetingText}
                        </div>

                        {/* Two Column Layout for Services and Inventory */}
                        <div className="grid grid-cols-2 gap-8 print:gap-4 mb-6 print:mb-4">
                            <div>
                                <h4 className="font-extrabold text-[#07261C] uppercase text-xs tracking-wider mb-2.5 border-b-2 border-[#D4AF37]/50 pb-1">Inkludierte Leistungen</h4>
                                <ul className="text-[13px] text-[#1E2E27] space-y-1.5">
                                    {includedServices.filter(s => s.included).map((service, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <CheckCircle2 size={14} className="text-[#D4AF37] flex-shrink-0 mt-0.5" />
                                            <span>{service.name}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-extrabold text-[#07261C] uppercase text-xs tracking-wider mb-2.5 border-b-2 border-[#D4AF37]/50 pb-1">Inventarliste (Auszug)</h4>
                                <ul className="text-[13px] text-[#1E2E27] space-y-1 list-disc list-inside">
                                    {inventoryList.map((item, idx) => (
                                        <li key={idx}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Pricing Box */}
                        <div className="flex justify-end mb-6 print:mb-2 avoid-break-inside">
                            <div className="border-2 border-[#D4AF37] rounded-lg p-3 bg-[#FAF8F5] w-full max-w-[260px] shadow-sm">
                                <h5 className="font-extrabold text-sm text-[#07261C] mb-1.5">Ihr Festpreis</h5>
                                <div className="pt-1.5 border-t border-[#D4AF37]/35">
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[11px] text-[#3B5248] font-bold uppercase tracking-widest">Gesamt</span>
                                        <div className="text-end">
                                            <span className="text-xl font-black text-[#07261C]">{fixedPrice.toFixed(2)} €</span>
                                            <p className="text-[10px] text-[#5C7268] mt-0.5 font-medium">{taxMode === 'inkl_mwst' ? 'inkl. 19% MwSt.' : 'zzgl. 19% MwSt.'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer & Conditions */}
                        <div className="mt-auto pt-4 print:mt-0 print:pt-0">
                            <div className="bg-[#FAF8F5] p-3.5 print:p-2 rounded text-[11px] text-[#3B5248] space-y-1.5 print:space-y-1 border border-[#07261C]/10 mb-5 print:mb-2">
                                <p><strong className="text-[#07261C]">Hinweis:</strong> {legalNote}</p>
                                <p><strong className="text-[#07261C]">Bedingung:</strong> {changeCondition}</p>
                                <p className="pt-1.5 font-semibold text-[#07261C]">
                                    Zur Bestätigung des Angebots oder bei Fragen antworten Sie einfach auf diese Nachricht oder kontaktieren Sie uns telefonisch.
                                </p>
                            </div>

                            {/* Footer Info matches InvoiceGenerator */}
                            <div className="mt-4 pt-4 print:mt-1 print:pt-1 border-t border-[#D4AF37]/30">
                                <div className="flex justify-between items-center gap-6 bg-transparent p-3.5 print:p-2 print:py-1.5 rounded-lg border border-gray-200 text-[11px] text-[#3B5248]">
                                    <div>
                                        <h4 className="font-extrabold text-[#07261C] uppercase mb-1.5 text-xs tracking-wider">Bankverbindung</h4>
                                        <p className="font-bold text-[#07261C] text-xs">{BRAND.bank.accountHolder}</p>
                                        <p className="font-semibold text-[#3B5248] text-xs mb-2">{BRAND.bank.bankName}</p>
                                        <div className="font-mono bg-[#FAF8F5] border border-[#D4AF37]/60 py-1.5 px-2.5 rounded text-[#07261C] font-extrabold inline-block whitespace-nowrap text-[11px] tracking-wider shadow-xs">
                                            IBAN: {BRAND.bank.iban}
                                        </div>
                                    </div>
                                    <div className="text-end shrink-0 space-y-0.5">
                                        <h4 className="font-extrabold text-[#07261C] uppercase mb-1.5 text-xs tracking-wider">Kontakt</h4>
                                        <p className="whitespace-nowrap">Telefon: <span className="text-[#0F3D32] font-extrabold">{BRAND.phoneIntl}</span></p>
                                        <p className="whitespace-nowrap">E-Mail: <span className="text-[#0F3D32] font-extrabold">{BRAND.email}</span></p>
                                        <p className="whitespace-nowrap">Webseite: <span className="text-[#0F3D32] font-extrabold">www.{BRAND.websiteDomain}</span></p>
                                        <p className="pt-2 text-sm font-bold text-[#B88F1D] italic whitespace-nowrap">Wir freuen uns auf Ihren Auftrag!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </div>
    );
}
