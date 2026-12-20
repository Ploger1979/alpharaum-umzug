'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Printer, Download, Plus, Trash2, RotateCcw, FileText, Layers, Save, ArrowLeft, Shield, Truck, Navigation, Loader2, Send, CheckCircle2, Clock } from 'lucide-react';
import { logout } from '@/app/actions/auth';
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AddressAutocomplete from './AddressAutocomplete';
import { formatGermanAddress } from '@/lib/address-formatter';
import { calculateSubtotal, calculateTax, calculateTotal, InvoiceItem } from '@/lib/invoice-calculations';
import { BRAND } from '@/lib/brand';

export default function InvoiceGenerator() {
    const t = useTranslations('Invoice');
    const locale = useLocale();
    const router = useRouter();

    const [customerName, setCustomerName] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [invoiceNr, setInvoiceNr] = useState('AR-RE-' + new Date().getFullYear() + '-001');
    const [paymentStatus, setPaymentStatus] = useState<'open' | 'paid' | 'overdue'>('open');
    const [lexwareInvoiceId, setLexwareInvoiceId] = useState('');
    const [isSyncingLexware, setIsSyncingLexware] = useState(false);

    const getDueDateFormatted = (dateStr: string): string => {
        const parsed = new Date(`${dateStr}T00:00:00`);
        if (Number.isNaN(parsed.getTime())) return '';
        parsed.setDate(parsed.getDate() + 7);
        return parsed.toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };
    const dueDateFormatted = getDueDateFormatted(invoiceDate);

    const searchParams = useSearchParams();
    const requestId = searchParams.get('request_id');

    useEffect(() => {
        if (requestId) {
            loadRequestData(requestId);
        }
    }, [requestId]);

    async function loadRequestData(id: string) {
        if (id === 'demo-request') {
            setCustomerName('Max Mustermann');
            setCustomerAddress(formatGermanAddress('Musterstraße 12, 10115 Berlin'));
            setFromAddress(formatGermanAddress('Musterstraße 12, 10115 Berlin'));
            setToAddress(formatGermanAddress('Beispielweg 99, 20095 Hamburg'));
            setDistance('290');
            setFloor('2');
            setElevator('No');
            setCustomerPhone('+49 123 456789');
            setCustomerEmail('max.mustermann@example.com');

            setItems([
                { id: '1', description: t('movingService'), qty: 5, price: 50 },
                { id: '2', description: t('cartons'), qty: 20, price: 2.5 },
                { id: '3', description: 'Waschmaschine Transport', qty: 1, price: 50 }
            ]);
            return;
        }

        async function loadRequest() {
            if (!id || id === 'demo-request') return;

            // 1. Try to load existing invoice first
            try {
                const invRes = await fetch(`/api/invoices/${id}`);
                const invData = await invRes.ok ? await invRes.json() : { success: false };
                if (invData.success && invData.invoice) {
                    const inv = invData.invoice;
                    setCustomerName(inv.customerName);
                    setCustomerAddress(formatGermanAddress(inv.customerAddress));
                    setFromAddress(formatGermanAddress(inv.fromAddress));
                    setToAddress(formatGermanAddress(inv.toAddress));
                    setFloor(inv.floor);
                    setElevator(inv.elevator);
                    setDistance(inv.distance);
                    setCustomerPhone(inv.customerPhone || '');
                    setCustomerEmail(inv.customerEmail || '');
                    setSource(inv.source || 'Website');
                    setCompanyCity(inv.companyCity || '');
                    const loadedTaxId = inv.companyTaxId;
                    const finalTaxId = (!loadedTaxId || loadedTaxId === '4080538293' || loadedTaxId === '040 805 3416 8') ? '040 805 34168' : loadedTaxId;
                    setCompanyTaxId(finalTaxId);
                    setInvoiceNr(inv.invoiceNr);
                    setInvoiceDate(new Date(inv.invoiceDate).toISOString().split('T')[0]);
                    setItems(inv.items);
                    setPaymentStatus(inv.paymentStatus || 'open');
                    setLexwareInvoiceId(inv.lexwareInvoiceId || '');
                    if (inv.tax === 0) setHasTax(false);
                    return; // Exit early if we loaded an existing invoice
                }
            } catch (err) {
                console.error('Error fetching invoice', err);
            }

            // 2. If no existing invoice, generate from request
            try {
                const res = await fetch(`/api/requests/${id}`);
                const data = await res.ok ? await res.json() : { success: false };
                
                if (data.success && data.request) {
                    const r = data.request;
                    setCustomerName(`${r.customer.firstName} ${r.customer.lastName}`);
                    setCustomerAddress(formatGermanAddress(r.addresses.from || '')); // Default billing to 'From'
                    setFromAddress(formatGermanAddress(r.addresses.from));
                    setToAddress(formatGermanAddress(r.addresses.to));
                    setFloor(r.details.floorsFrom ? String(r.details.floorsFrom) : '');
                    setElevator(r.details.elevatorFrom ? 'Yes' : 'No');
                    setCustomerPhone(r.customer.phone || '');
                    setCustomerEmail(r.customer.email || '');

                    // Initialize default item
                    const newItems: InvoiceItem[] = [
                        { id: Date.now().toString(), description: t('movingService') || 'Umzug Service', qty: 1, price: 0 }
                    ];

                    // Map cartons if they exist
                    const cartonsItem = r.items?.find((i: any) => i.key === 'cartons');
                    if (cartonsItem) {
                        newItems.push({
                            id: (Date.now() + 1).toString(),
                            description: t('cartons') || 'Umzugskartons',
                            qty: cartonsItem.qty || 10,
                            price: 0
                        });
                    }

                    setItems(newItems);
                }
            } catch (error) {
                console.error('Error loading request', error);
            }
        }
        loadRequest();
    }

    // New Fields
    const [fromAddress, setFromAddress] = useState('');
    const [toAddress, setToAddress] = useState('');
    const [distance, setDistance] = useState('');
    const [floor, setFloor] = useState('');
    const [elevator, setElevator] = useState('No');

    // Customer Contact & Source
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [source, setSource] = useState('Website');
    const [companyCity, setCompanyCity] = useState('');
    const [companyTaxId, setCompanyTaxId] = useState('040 805 34168');

    const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

    const showToast = (type: 'success' | 'error', text: string, duration = 4500) => {
        setToast({ type, text });
        setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), duration);
    };

    const [items, setItems] = useState<InvoiceItem[]>([
        { id: '1', description: t('movingService'), qty: 1, price: 0 }
    ]);

    const addItem = () => {
        setItems([...items, { id: Date.now().toString(), description: '', qty: 1, price: 0 }]);
    };

    const removeItem = (id: string) => {
        setItems(items.filter(i => i.id !== id));
    };

    const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
        setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
    };

    const [hasTax, setHasTax] = useState(true);

    const calcSub = () => calculateSubtotal(items);
    const calcTax = () => calculateTax(items, hasTax);
    const calcTotal = () => calculateTotal(items, hasTax);

    const handleSave = async () => {
        if (requestId === 'demo-request') {
            showToast('error', 'Demo-Anfrage kann nicht gespeichert werden.');
            return;
        }

        // Strict German validation: never save an empty or 0 € invoice
        const missingFields: string[] = [];
        if (!customerName.trim()) missingFields.push('Kundenname');
        if (!customerAddress.trim()) missingFields.push('Kundenadresse');
        const hasValidItem = items.some((i) => i.description.trim().length > 0 && Number(i.qty) > 0 && Number(i.price) > 0);
        if (!hasValidItem || calcTotal() <= 0) {
            missingFields.push('mindestens eine Position mit Betrag > 0 €');
        }

        if (missingFields.length > 0) {
            showToast(
                'error',
                `Speichern nicht möglich – bitte füllen Sie zuerst aus: ${missingFields.join(', ')}.`,
                6000
            );
            return;
        }

        const targetRequestId = requestId || `manual-${Date.now()}`;

        try {
            setIsSaving(true);
            const res = await fetch('/api/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requestId: targetRequestId,
                    invoiceNr,
                    invoiceDate: new Date(invoiceDate),
                    customerName: customerName.trim(),
                    customerAddress: customerAddress.trim(),
                    customerPhone: customerPhone.trim(),
                    customerEmail: customerEmail.trim(),
                    source,
                    companyTaxId,
                    fromAddress,
                    toAddress,
                    distance,
                    floor,
                    elevator,
                    items,
                    subtotal: calcSub(),
                    tax: calcTax(),
                    total: calcTotal(),
                    paymentStatus,
                    paidAt: paymentStatus === 'paid' ? new Date() : null,
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                const savedNr = data.newInvoiceNr || invoiceNr;
                if (data.newInvoiceNr) {
                    setInvoiceNr(data.newInvoiceNr);
                }
                if (!requestId) {
                    router.replace(`/${locale}/invoice?request_id=${targetRequestId}`);
                }
                showToast('success', `Rechnung ${savedNr} wurde erfolgreich gespeichert!`, 4500);
            } else {
                showToast('error', data.error || 'Fehler beim Speichern der Rechnung.', 6000);
            }
        } catch (error) {
            console.error('Error saving invoice', error);
            showToast('error', 'Verbindungsfehler zum Server. Bitte prüfen Sie, ob der Server läuft, und versuchen Sie es erneut.', 6000);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSyncLexware = async () => {
        if (requestId === 'demo-request') {
            showToast('error', 'Demo-Anfrage kann nicht an Lexware Office übertragen werden.');
            return;
        }
        if (!customerName.trim() || !customerAddress.trim() || calcTotal() <= 0) {
            showToast('error', 'Bitte zuerst Kundenname, Kundenadresse und mindestens eine Position mit Betrag > 0 € eintragen.', 5500);
            return;
        }

        try {
            setIsSyncingLexware(true);
            const res = await fetch('/api/lexware/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requestId: requestId || undefined,
                    invoiceNr,
                    invoiceDate,
                    customerName: customerName.trim(),
                    customerAddress: customerAddress.trim(),
                    customerEmail: customerEmail.trim(),
                    customerPhone: customerPhone.trim(),
                    items,
                    hasTax,
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setLexwareInvoiceId(data.lexwareInvoiceId || 'synced');
                showToast('success', data.message || 'Rechnungsentwurf erfolgreich an Lexware Office übertragen!', 5000);
            } else {
                showToast('error', data.error || 'Übertragung an Lexware Office fehlgeschlagen.', 7000);
            }
        } catch (err) {
            console.error('Lexware sync error:', err);
            showToast('error', 'Netzwerkfehler bei der Übertragung an Lexware Office.', 5500);
        } finally {
            setIsSyncingLexware(false);
        }
    };

    const applyAlpharaumPreset = (mode: 'stundenbasis' | 'festpreis') => {
        const now = Date.now();
        if (mode === 'stundenbasis') {
            // Net unit prices so +19% MwSt. equals exact gross rates: 69,00 €, 35,00 €, 2,00 €
            setHasTax(true);
            setItems([
                { id: `${now}-1`, description: 'LKW 3,5t inkl. Fahrer (69,00 €/Std. inkl. MwSt.)', qty: 3, price: 57.98 },
                { id: `${now}-2`, description: 'Zusätzlicher Umzugshelfer (35,00 €/Std. inkl. MwSt.)', qty: 3, price: 29.41 },
                { id: `${now}-3`, description: 'An-/Abfahrt ab Beladestelle (2,00 €/km inkl. MwSt.)', qty: 20, price: 1.68 },
            ]);
        } else {
            setHasTax(true);
            setItems([
                { id: `${now}-1`, description: 'Komplett-Umzug zum verbindlichen Festpreis (inkl. Transport, Sicherung & Montage)', qty: 1, price: 0 },
            ]);
        }
    };

    const isAutoOverdue = (() => {
        if (paymentStatus === 'paid') return false;
        const parsed = new Date(`${invoiceDate}T00:00:00`);
        if (Number.isNaN(parsed.getTime())) return false;
        const due = new Date(parsed);
        due.setDate(due.getDate() + 7);
        return new Date() > due;
    })();

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPDF = async () => {
        const invoiceEl = document.getElementById('invoice');
        if (!invoiceEl) {
            alert('Rechnungselement nicht gefunden');
            return;
        }

        try {
            setIsGeneratingPDF(true);
            const { jsPDF } = await import('jspdf');
            // Use html2canvas-pro which natively supports modern CSS Color 4 functions (lab, oklch)
            const html2canvasModule = await import('html2canvas-pro');
            const html2canvas = (html2canvasModule as any).default || html2canvasModule;

            const canvas = await html2canvas(invoiceEl, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                windowWidth: 1200,
                onclone: (clonedDoc: Document) => {
                    const clonedInvoice = clonedDoc.getElementById('invoice');
                    if (clonedInvoice) {
                        clonedInvoice.style.zoom = '1';
                        clonedInvoice.style.transform = 'none';
                        clonedInvoice.style.boxShadow = 'none';
                        clonedInvoice.style.margin = '0';
                    }
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            // Open cleanly centered as a single full A4 page in Adobe Acrobat / Chrome / Edge (never zoomed-in Fit Width)
            pdf.setDisplayMode('fullpage', 'single');

            const pageWidth = 210;
            const pageHeight = 297;
            const pdfHeight = (canvas.height * pageWidth) / canvas.width;

            if (pdfHeight <= pageHeight) {
                pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pdfHeight);
            } else if (pdfHeight <= 370) {
                // Fit cleanly onto ONE crisp A4 page (prevents orphan footer spilling onto page 2)
                const scale = pageHeight / pdfHeight;
                const scaledWidth = pageWidth * scale;
                const xOffset = (pageWidth - scaledWidth) / 2;
                pdf.addImage(imgData, 'PNG', xOffset, 0, scaledWidth, pageHeight);
            } else {
                let heightLeft = pdfHeight;
                let position = 0;

                pdf.addImage(imgData, 'PNG', 0, position, pageWidth, pdfHeight);
                heightLeft -= pageHeight;

                while (heightLeft > 0) {
                    position = heightLeft - pdfHeight;
                    pdf.addPage();
                    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, pdfHeight);
                    heightLeft -= pageHeight;
                }
            }

            const safeInvoiceNr = (invoiceNr || 'RE-Entwurf').replace(/[^a-zA-Z0-9-_]/g, '_');
            pdf.save(`Rechnung_${safeInvoiceNr}.pdf`);
        } catch (error) {
            console.error('Fehler bei der PDF-Erstellung:', error);
            alert('Fehler bei der PDF-Erstellung. Bitte versuchen Sie es erneut.');
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    const resetForm = () => {
        if (confirm('Reset form?')) {
            setCustomerName('');
            setCustomerAddress('');
            setCustomerPhone('');
            setCustomerEmail('');
            setSource('Website');
            setCompanyTaxId('040 805 34168');
            setCompanyCity('');
            setFromAddress('');
            setToAddress('');
            setDistance('');
            setFloor('');
            setItems([{ id: '1', description: t('movingService'), qty: 1, price: 0 }]);
        }
    };

    const handleLogout = async () => {
        await logout();
        Cookies.remove('admin_session');
        router.refresh();
        router.push('/');
    };

    // Auto-fill templates
    const applyTemplate = (type: string) => {
        let desc = '';
        switch (type) {
            case 'moving': desc = t('movingService'); break;
            case 'clearance': desc = t('clearanceService'); break;
            case 'transport': desc = t('furnitureTransport'); break;
            case 'kitchen': desc = t('kitchenAssembly'); break;
        }
        if (desc) {
            setItems([...items, { id: Date.now().toString(), description: desc, qty: 1, price: 0 }]);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a] p-4 font-sans print:p-0 print:bg-white text-gray-900 dark:text-white transition-colors duration-300">
            {toast && (
                <div
                    role="status"
                    className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-xl px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold flex items-center gap-2.5 border print:hidden ${
                        toast.type === 'success'
                            ? 'bg-[#07261C] text-white border-[#34D399]/60'
                            : 'bg-red-700 text-white border-red-400'
                    }`}
                >
                    {toast.type === 'success' && <CheckCircle2 size={18} className="text-[#34D399] shrink-0" />}
                    <span>{toast.text}</span>
                </div>
            )}

            {/* Header / Navigation */}
            <div className="max-w-7xl mx-auto mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 print:hidden">
                <h1 className="text-2xl font-bold text-foreground dark:text-gold flex items-center gap-2">
                    <Printer className="text-gold" />
                    {requestId ? t('editInvoice') || 'Rechnung bearbeiten' : t('title')}
                </h1>
                <div className="flex flex-wrap justify-center gap-3 w-full sm:w-auto">
                    {/* Back to Dashboard Button for Admins */}
                    <Link
                        href={`/${locale}/admin`}
                        className="px-4 py-2 bg-card text-foreground hover:bg-muted rounded-xl flex items-center gap-2 transition-all duration-300 font-bold shadow-sm border border-border hover:border-gold/40 transform hover:-translate-y-0.5 active:translate-y-0"
                        title={t('backToDashboard') || "Back to Dashboard"}
                    >
                        <ArrowLeft size={18} className="text-gold" />
                        <span>{t('backToDashboard') || "Dashboard"}</span>
                    </Link>
                    
                    {/* Action Buttons */}
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-4 py-2 bg-card dark:bg-[#13221C] hover:bg-muted text-foreground border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                    >
                        {isSaving ? <Loader2 size={18} className="animate-spin text-gold" /> : <Save size={18} className="text-gold" />}
                        <span className="hidden sm:inline">{isSaving ? 'Speichert...' : 'Speichern'}</span>
                    </button>
                    <button
                        onClick={handleSyncLexware}
                        disabled={isSyncingLexware}
                        className={`px-4 py-2 font-bold rounded-xl shadow-sm hover:shadow-md flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 ${
                            lexwareInvoiceId
                                ? 'bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-500'
                                : 'bg-[#0F3D32] hover:bg-[#145042] text-white border border-[#E5B842]/50'
                        }`}
                        title="Bestätigte Rechnung als Entwurf an Lexware Office übertragen"
                    >
                        {isSyncingLexware ? (
                            <Loader2 size={17} className="animate-spin text-[#F5D77F]" />
                        ) : lexwareInvoiceId ? (
                            <CheckCircle2 size={17} className="text-[#34D399]" />
                        ) : (
                            <Send size={16} className="text-[#F5D77F]" />
                        )}
                        <span className="hidden sm:inline">
                            {lexwareInvoiceId ? 'In Lexware ✓' : 'An Lexware senden'}
                        </span>
                    </button>
                    <button
                        onClick={handleDownloadPDF}
                        disabled={isGeneratingPDF}
                        className="px-5 py-2 bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 text-[#08110D] font-black rounded-xl shadow-md hover:shadow-lg shadow-[#D7A33D]/20 flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                        title="PDF herunterladen"
                    >
                        {isGeneratingPDF ? (
                            <>
                                <Loader2 size={18} className="animate-spin text-[#08110D]" />
                                <span className="hidden sm:inline">PDF wird erstellt...</span>
                            </>
                        ) : (
                            <>
                                <Download size={18} className="text-[#08110D]" />
                                <span className="hidden sm:inline">PDF herunterladen</span>
                                <span className="sm:hidden">PDF</span>
                            </>
                        )}
                    </button>
                    <button
                        onClick={handlePrint}
                        className="px-4 py-2 bg-card dark:bg-[#13221C] hover:bg-muted text-foreground border border-border hover:border-gold/40 font-bold rounded-xl shadow-sm hover:shadow-md flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                        title="Drucken"
                    >
                        <Printer size={18} className="text-gold" />
                        <span className="hidden sm:inline">Drucken</span>
                        <span className="sm:hidden">Drucken</span>
                    </button>
                </div>
            </div>

            {/* Split View Container - Premium Side-by-Side Layout */}
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 lg:gap-12 print:block print:max-w-none">

                {/* 1. INPUT FORM (Hidden in Print) */}
                <div className="w-full lg:w-[45%] bg-card dark:bg-[#13221C]/95 backdrop-blur-md p-6 rounded-2xl shadow-2xl border border-border dark:border-[#233B31] h-fit print:hidden transition-colors duration-300">
                    <h2 className="text-lg font-bold text-foreground dark:text-gold mb-4 border-b border-border dark:border-[#233B31] pb-3 flex items-center gap-2">
                        <Layers size={20} className="text-gold" />
                        {requestId ? t('editInvoice') || 'Rechnung bearbeiten' : t('createTitle')}
                    </h2>

                    <div className="space-y-6">
                        {/* Meta Data */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">{t('invoiceDate')}</label>
                                <input
                                    type="date"
                                    value={invoiceDate}
                                    onChange={(e) => setInvoiceDate(e.target.value)}
                                    className="w-full bg-background dark:bg-[#0B1411] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">{t('invoiceNr')}</label>
                                <input
                                    type="text"
                                    value={invoiceNr}
                                    onChange={(e) => setInvoiceNr(e.target.value)}
                                    placeholder={!requestId ? "Wird automatisch generiert" : ""}
                                    disabled={!requestId}
                                    className="w-full bg-background dark:bg-[#0B1411] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors disabled:opacity-50"
                                />
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Steuer-Nr.</label>
                                <input
                                    type="text"
                                    value={companyTaxId}
                                    onChange={(e) => setCompanyTaxId(e.target.value)}
                                    placeholder="z.B. 123/456/789"
                                    className="w-full bg-background dark:bg-[#0B1411] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors"
                                />
                            </div>
                        </div>

                        {/* Customer Info & Source */}
                        <div className="space-y-3 p-4 bg-muted/60 dark:bg-[#0B1411] rounded-xl border border-border dark:border-[#233B31] transition-colors">
                            <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                                    <Shield size={16} className="text-gold" /> {t('customerInfo')}
                                </div>
                                {/* Source Dropdown */}
                                <select 
                                    value={source} 
                                    onChange={(e) => setSource(e.target.value)}
                                    className="bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] text-xs rounded-lg p-1.5 text-foreground focus:outline-none focus:border-gold"
                                >
                                    <option value="Website">Website</option>
                                    <option value="WhatsApp">WhatsApp</option>
                                    <option value="Kleinanzeigen">Kleinanzeigen</option>
                                    <option value="Facebook">Facebook</option>
                                    <option value="Andere">Andere</option>
                                </select>
                            </div>
                            <input
                                type="text"
                                value={customerName}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomerName(e.target.value)}
                                className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors"
                                placeholder={t('customerName')}
                            />
                            <AddressAutocomplete
                                placeholder={t('customerAddress')}
                                value={customerAddress}
                                onChange={(val: string) => setCustomerAddress(val)}
                                rows={2}
                                className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors"
                            />
                            <div className="grid grid-cols-2 gap-3 mt-3">
                                <input
                                    type="text"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors"
                                    placeholder={t('phone') || 'Telefon'}
                                />
                                <input
                                    type="email"
                                    value={customerEmail}
                                    onChange={(e) => setCustomerEmail(e.target.value)}
                                    className="w-full bg-card dark:bg-[#13221C] border border-border dark:border-[#233B31] rounded-xl p-2.5 text-sm text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-colors"
                                    placeholder={t('email') || 'E-Mail'}
                                />
                            </div>
                        </div>

                        {/* Move Details */}
                        <div className="space-y-3 p-4 bg-muted/60 dark:bg-[#0B1411] rounded-xl border border-border dark:border-[#233B31] transition-colors">
                            <div className="flex items-center gap-2 mb-2 text-gold font-semibold text-sm">
                                <Truck size={16} className="text-gold" /> Details
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <AddressAutocomplete placeholder={t('from')} value={fromAddress} onChange={(val: string) => setFromAddress(val)} rows={2} className="w-full text-sm border border-border dark:border-[#233B31] rounded-xl p-2.5 bg-card dark:bg-[#13221C] text-foreground focus:border-gold focus:outline-none transition-colors" />
                                <AddressAutocomplete placeholder={t('to')} value={toAddress} onChange={(val: string) => setToAddress(val)} rows={2} className="w-full text-sm border border-border dark:border-[#233B31] rounded-xl p-2.5 bg-card dark:bg-[#13221C] text-foreground focus:border-gold focus:outline-none transition-colors" />
                                <div className="relative">
                                    <input type="number" placeholder={t('distance')} value={distance} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDistance(e.target.value)} className="w-full text-sm border border-border dark:border-[#233B31] rounded-xl p-2.5 ps-8 bg-card dark:bg-[#13221C] text-foreground focus:border-gold focus:outline-none transition-colors" />
                                    <Navigation size={14} className="absolute top-3.5 start-2.5 text-muted-foreground" />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="text" placeholder={t('floor')} value={floor} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFloor(e.target.value)} className="w-full text-sm border border-border dark:border-[#233B31] rounded-xl p-2.5 bg-card dark:bg-[#13221C] text-foreground focus:border-gold focus:outline-none transition-colors" />
                                    <select value={elevator} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setElevator(e.target.value)} className="w-full text-sm border border-border dark:border-[#233B31] rounded-xl p-2.5 bg-card dark:bg-[#13221C] text-foreground focus:border-gold focus:outline-none transition-colors">
                                        <option value="No" className="text-foreground bg-card">{t('noElevator')}</option>
                                        <option value="Yes" className="text-foreground bg-card">{t('elevator')}</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Items Manager */}
                        <div>
                            {/* Payment Status + 1-Click Alpharaum Pricing Presets */}
                            <div className="mb-4 p-3.5 rounded-xl bg-muted/60 border border-border space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                        <Clock size={13} className="text-emerald" />
                                        Zahlungsstatus
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentStatus('open')}
                                            className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                                                paymentStatus !== 'paid' && !isAutoOverdue
                                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                                    : 'bg-card text-muted-foreground border border-border hover:border-amber-300'
                                            }`}
                                        >
                                            Offen
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentStatus('paid')}
                                            className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                                                paymentStatus === 'paid'
                                                    ? 'bg-emerald-600 text-white border border-emerald-700'
                                                    : 'bg-card text-muted-foreground border border-border hover:border-emerald-500'
                                            }`}
                                        >
                                            Bezahlt ✓
                                        </button>
                                        {isAutoOverdue && (
                                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-red-100 text-red-700 border border-red-200">
                                                Überfällig (&gt;7 Tage)
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/70">
                                    <span className="text-[11px] font-bold text-muted-foreground">Vorlagen:</span>
                                    <button
                                        type="button"
                                        onClick={() => applyAlpharaumPreset('stundenbasis')}
                                        className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-[#0F3D32]/10 hover:bg-[#0F3D32] text-[#0F3D32] hover:text-white transition"
                                    >
                                        + Stundenbasis (69 €/35 €/2 €)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => applyAlpharaumPreset('festpreis')}
                                        className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#8E6A1C] hover:text-[#08110D] transition"
                                    >
                                        + Festpreis-Pauschale
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide mb-2 flex justify-between items-center">
                                <span>{t('items')}</span>
                                <button onClick={addItem} className="text-gold hover:text-gold-hover text-xs flex items-center gap-1 font-bold transition">
                                    <Plus size={14} /> {t('addItem')}
                                </button>
                            </h3>
                            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-2 items-start bg-muted/60 dark:bg-[#0B1411] p-2.5 rounded-xl border border-border dark:border-[#233B31] group hover:border-gold/50 transition transition-colors">
                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                            className="flex-grow min-w-0 bg-transparent border-b border-border dark:border-[#233B31] focus:border-gold outline-none text-sm py-1 text-foreground transition-colors"
                                            placeholder={t('desc')}
                                        />
                                        <input
                                            type="number"
                                            value={item.price}
                                            onChange={(e) => updateItem(item.id, 'price', Number(e.target.value))}
                                            className="w-24 bg-transparent border-b border-border dark:border-[#233B31] focus:border-gold outline-none text-sm py-1 text-end text-foreground transition-colors"
                                            placeholder={t('total')}
                                        />
                                        <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Totals Manager (Left Sidebar) */}
                        <div className="bg-muted/60 dark:bg-[#0B1411] p-4 rounded-xl border border-border dark:border-[#233B31] transition-colors">
                            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide mb-4">
                                Rechnungsbetrag
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>{t('subtotal')}</span>
                                    <span>{calcSub().toFixed(2)} €</span>
                                </div>
                                <label className="flex items-center justify-between cursor-pointer text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={hasTax}
                                            onChange={(e) => setHasTax(e.target.checked)}
                                            className="w-4 h-4 accent-[#D7A33D] rounded focus:ring-gold"
                                        />
                                        <span>19% MwSt. berechnen</span>
                                    </div>
                                    <span>{calcTax().toFixed(2)} €</span>
                                </label>
                                <div className="border-t border-border dark:border-[#233B31] pt-2 flex justify-between items-center font-extrabold text-lg text-foreground dark:text-gold">
                                    <span>{t('grandTotal')}</span>
                                    <span>{calcTotal().toFixed(2)} €</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* 2. LIVE PREVIEW (The Paper) */}
                <div className="relative w-full lg:w-[55%] flex justify-center print:block">
                    {/* Floating Mobile Action Buttons */}
                    <div className="lg:hidden fixed bottom-6 right-6 z-50 print:hidden flex flex-col gap-3">
                        <button 
                            onClick={handleDownloadPDF}
                            disabled={isGeneratingPDF}
                            className="bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] p-4 rounded-full shadow-2xl flex items-center justify-center text-[#08110D] font-bold transform hover:scale-110 active:scale-95 transition-all disabled:opacity-60"
                            title="PDF herunterladen"
                        >
                            {isGeneratingPDF ? <Loader2 size={24} className="animate-spin text-[#08110D]" /> : <Download size={24} />}
                        </button>
                        <button 
                            onClick={handlePrint} 
                            className="bg-card dark:bg-[#13221C] border-2 border-gold/50 p-4 rounded-full shadow-xl flex items-center justify-center text-foreground transform hover:scale-110 active:scale-95 transition-all"
                            title="Drucken"
                        >
                            <Printer size={24} className="text-gold" />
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
                            body { margin: 0; padding: 0; }
                            .a4-paper { zoom: 1 !important; min-height: 100vh !important; } 
                        }
                    ` }} />

                    <div
                        id="invoice"
                        className="a4-paper bg-white text-black shadow-2xl print:shadow-none print:m-0 relative overflow-hidden"
                        style={{
                            width: '210mm',
                            minHeight: 'auto',
                            fontFamily: 'Arial, sans-serif'
                        }}
                    >
                        {/* Print-specific padding injected via nested style to keep inline styles clean */}
                        <style dangerouslySetInnerHTML={{ __html: `
                            #invoice { padding: 40px; }
                            @media print {
                                #invoice { padding: 15mm 10mm !important; }
                                .avoid-break-inside { page-break-inside: avoid; break-inside: avoid; }
                            }
                        `}} />
                        {/* ---------------- WATERMARK (Centered behind content, hidden in raw print reflow) ---------------- */}
                        <div
                            aria-hidden="true"
                            className="print:hidden"
                            style={{
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                bottom: 0,
                                left: 0,
                                zIndex: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                pointerEvents: 'none',
                                overflow: 'hidden',
                            }}
                        >
                            <img
                                src={BRAND.logos.watermark || BRAND.logos.fullLight}
                                alt=""
                                style={{
                                    width: '68%',
                                    opacity: 0.055,
                                    transform: 'translateY(8%)',
                                }}
                            />
                        </div>
                        {/* ------------------------------------------- */}

                        <div className="relative z-10 flex flex-col min-h-full">

                            {/* TOP SECTION */}
                            <div className="flex-grow">
                                {/* Header: Logo & Company */}
                                <div className="relative flex justify-between items-start border-b-4 border-[#D7A33D] pb-6 mb-8 print:pb-2 print:mb-4">
                                    {/* Left: Brand Logo & Company Information */}
                                    <div className="flex flex-col items-start gap-2 max-w-[55%] z-10">
                                        <img src={BRAND.logos.fullLight} alt={BRAND.name} className="h-16 w-auto object-contain drop-shadow-sm" />
                                        <p className="text-[11px] text-gray-600 leading-snug mt-1">
                                            <span className="font-semibold text-gray-700">{BRAND.tagline}</span><br />
                                            {BRAND.address.street}, {BRAND.address.postalCode} {BRAND.address.city}
                                        </p>
                                    </div>
                                    {/* Right: Invoice Meta Details */}
                                    <div className="text-end shrink-0 z-10">
                                        <h1 className="text-3xl font-black text-[#1E1914] uppercase tracking-wider mb-2 whitespace-nowrap">{t('invoiceTitle')}</h1>
                                        <p className="text-sm font-bold text-gray-600 whitespace-nowrap">
                                            <span className="text-gray-500">{t('invoiceNr')}:</span>{' '}
                                            <span className="text-black text-lg font-black">{invoiceNr || <span className="text-gray-400 italic font-normal text-sm">Wird generiert</span>}</span>
                                        </p>
                                        {companyTaxId && <p className="text-sm font-bold text-gray-600 whitespace-nowrap">Steuer-Nr.: <span className="text-black font-semibold">{companyTaxId}</span></p>}
                                        <p className="text-sm font-bold text-gray-600 whitespace-nowrap">
                                            <span className="text-gray-500">{t('date')}:</span>{' '}
                                            <span className="text-black font-semibold">{new Date(invoiceDate).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Address Section */}
                                <div className="mb-12 print:mb-4">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase mb-1 print:mb-0.5">{t('customerInfo')}</h3>
                                    <div className="flex justify-between items-center bg-transparent p-4 print:p-2 rounded-lg border border-gray-100">
                                        {/* Receiver */}
                                        <div className="text-base font-bold text-gray-900 leading-relaxed">
                                            {customerName || 'Musterkunde Name'}<br />
                                            <span className="font-normal whitespace-pre-line text-gray-700">
                                                {customerAddress || 'Musterstraße 123\n12345 Musterstadt'}
                                            </span>
                                        </div>

                                        {/* Contact Info */}
                                        <div className="text-end text-sm text-gray-600 space-y-1">
                                            {customerPhone && <p className="whitespace-nowrap"><span className="text-gray-400 mr-2">Tel:</span> <span className="font-bold text-gray-900">{customerPhone}</span></p>}
                                            {customerEmail && <p className="whitespace-nowrap"><span className="text-gray-400 mr-2">E-Mail:</span> <span className="font-bold text-gray-900">{customerEmail}</span></p>}
                                        </div>
                                    </div>
                                </div>

                                {/* Move Details (Gold Bar) */}
                                <div className="bg-[#F6F8FB] border-s-4 border-[#D7A33D] p-4 print:p-2 mb-8 print:mb-4 rounded-e-lg">
                                    <h3 className="text-xs font-bold text-[#0B2742] uppercase mb-2 print:mb-1 flex items-center gap-2">
                                        <Truck size={14} className="text-[#D7A33D]" /> {t('moveDetails')}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 print:gap-y-1 text-sm print:text-[13px] text-gray-800">
                                        <div className="flex justify-between border-b border-[#D7A33D]/30 pb-1 items-start">
                                            <span className="text-gray-500 mt-0.5">{t('from')}:</span>
                                            <span className="font-medium ms-2 text-end whitespace-pre-line">{fromAddress || '-'}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-[#D7A33D]/30 pb-1 items-start">
                                            <span className="text-gray-500 mt-0.5">{t('to')}:</span>
                                            <span className="font-medium ms-2 text-end whitespace-pre-line">{toAddress || '-'}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-[#D7A33D]/30 pb-1">
                                            <span className="text-gray-500">{t('date')}:</span>
                                            <span className="font-medium text-end">{new Date(invoiceDate).toLocaleDateString()}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-[#D7A33D]/30 pb-1">
                                            <span className="text-gray-500">{t('info')}:</span>
                                            <span className="font-medium text-end">
                                                {distance ? `${distance} km` : ''}
                                                {floor ? ` | ${t('floor')} ${floor}` : ''}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Items Table */}
                                <table className="w-full mb-8 print:mb-2">
                                    <thead>
                                        <tr className="bg-transparent text-gray-400 font-bold text-sm print:text-xs uppercase border-b border-gray-200">
                                            <th className="py-3 px-4 print:py-1 text-start rounded-s-md w-16 text-center">Nr.</th>
                                            <th className="py-3 px-4 print:py-1 text-start">Leistungsbeschreibung</th>
                                            <th className="py-3 px-4 print:py-1 text-end rounded-e-md w-32">{t('total')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-gray-700 text-sm">
                                        {items.map((item, index) => (
                                            <tr key={item.id} className="border-b border-gray-100 transition-colors bg-transparent print:text-xs avoid-break-inside">
                                                <td className="py-3 px-4 print:py-1.5 text-center text-gray-400 font-medium">{index + 1}</td>
                                                <td className="py-3 px-4 print:py-1.5 font-medium">{item.description}</td>
                                                <td className="py-3 px-4 print:py-1.5 text-end font-bold text-gray-900">
                                                    {(item.qty * item.price).toFixed(2)} €
                                                </td>
                                            </tr>
                                        ))}
                                        {/* Filler/Empty Rows for visual balance if short */}
                                        {items.length < 3 && Array(3 - items.length).fill(null).map((_, i) => (
                                            <tr key={`empty-${i}`} className="h-12 print:h-6 border-b border-gray-50">
                                                <td colSpan={3}></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* BOTTOM SECTION */}
                            <div className="avoid-break-inside mt-6 print:mt-2">
                                {/* Totals */}
                                <div className="flex justify-end mb-5 print:mb-2">
                                    <div className="bg-transparent p-4 print:p-2 rounded-lg border border-gray-200" style={{ minWidth: '260px', width: '45%' }}>
                                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                                            <span>{t('subtotal')}</span>
                                            <span>{calcSub().toFixed(2)} €</span>
                                        </div>
                                        {hasTax && (
                                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                                <span>{t('tax')}</span>
                                                <span>{calcTax().toFixed(2)} €</span>
                                            </div>
                                        )}
                                        <div className="border-t border-gray-300 my-2 pt-2 flex justify-between items-center gap-4 font-extrabold text-lg text-[#0B2742]">
                                            <span className="whitespace-nowrap">{t('grandTotal')}</span>
                                            <span className="whitespace-nowrap">{calcTotal().toFixed(2)} €</span>
                                        </div>
                                        {!hasTax && (
                                            <div className="text-[10px] text-gray-500 mt-2 text-end italic">
                                                Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Zahlungshinweis (DIN 5008 / § 286 BGB) */}
                                <div className="mb-5 print:mb-2 border-l-[3px] border-[#0F3D32] bg-[#FAF8F5] px-4 py-2.5 print:py-1.5 rounded-r-md text-xs print:text-[11px] leading-relaxed text-[#334155]">
                                    <strong className="text-[#0A241C] font-bold">Zahlungshinweis:</strong>{' '}
                                    Bitte überweisen Sie den Gesamtbetrag von{' '}
                                    <strong className="text-[#0A241C] font-bold whitespace-nowrap">
                                        {calcTotal().toFixed(2).replace('.', ',')} €
                                    </strong>{' '}
                                    innerhalb von 7 Tagen
                                    {dueDateFormatted ? (
                                        <>
                                            {' '}(bis zum{' '}
                                            <strong className="text-[#0A241C] font-bold whitespace-nowrap">
                                                {dueDateFormatted}
                                            </strong>
                                            )
                                        </>
                                    ) : null}{' '}
                                    ohne Abzug unter Angabe der Rechnungsnummer{' '}
                                    <strong className="text-[#0A241C] font-bold whitespace-nowrap">
                                        {invoiceNr}
                                    </strong>{' '}
                                    auf untenstehendes Konto.
                                </div>

                                {/* Footer Info */}
                                <div className="mt-4 pt-5 print:mt-1 print:pt-2 border-t border-gray-200">
                                    <div className="flex justify-between items-center bg-transparent p-4 print:p-2 print:py-1.5 rounded-lg border border-gray-200 text-xs print:text-[12px] text-gray-500">
                                        <div>
                                            <h4 className="font-extrabold text-[#0B2742] uppercase mb-2 text-sm">Bankverbindung</h4>
                                            <p className="font-bold text-gray-900 text-sm">{BRAND.bank.accountHolder}</p>
                                            <p className="font-bold text-gray-900 text-sm mb-2">{BRAND.bank.bankName}</p>
                                            <div className="font-mono bg-white border border-[#D7A33D]/50 py-2 px-3 rounded text-[#0B2742] font-extrabold inline-block whitespace-nowrap text-xs tracking-wider shadow-sm">
                                                IBAN: {BRAND.bank.iban}
                                            </div>
                                        </div>
                                        <div className="text-end">
                                            <h4 className="font-extrabold text-gray-700 uppercase mb-2 print:mb-0.5 text-sm print:text-[14px]">{t('contact')}</h4>
                                            <p>{t('phone')}: <span className="text-[#0B2742] font-extrabold">{BRAND.phoneIntl}</span></p>
                                            <p>{t('email')}: <span className="text-[#0B2742] font-extrabold">{BRAND.email}</span></p>
                                            <p>{t('web')}: <span className="text-[#0B2742] font-extrabold">www.{BRAND.websiteDomain}</span></p>
                                            <p className="mt-4 print:mt-1 text-lg print:text-sm font-bold text-[#D7A33D] italic">{t('footerNote') || 'Vielen Dank für Ihren Auftrag!'}</p>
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

