'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
    CheckCircle2,
    Printer,
    Download,
    Truck,
    PenTool,
    RotateCcw,
    ShieldCheck,
    AlertCircle,
    Loader2,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';
import { downloadElementAsA4Pdf } from '@/lib/pdf-export';

interface ClientOfferPageProps {
    offer: Record<string, any>;
    locale: string;
    canSign: boolean;
    signToken: string;
}

export default function ClientOfferPage({
    offer,
    locale,
    canSign,
    signToken,
}: ClientOfferPageProps) {
    const [isAccepted, setIsAccepted] = useState(offer.status === 'accepted');
    const [acceptedAt, setAcceptedAt] = useState<string | null>(offer.acceptedAt || null);
    const [acceptedByName, setAcceptedByName] = useState<string>(
        offer.acceptedByName || offer.customerName || ''
    );
    const [signatureDataUrl, setSignatureDataUrl] = useState<string>(offer.signatureDataUrl || '');
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const isDrawingRef = useRef(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || isAccepted || !canSign) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#07261C';
    }, [isAccepted, canSign]);

    const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current!;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.setPointerCapture(e.pointerId);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const pt = getCanvasPoint(e);
        isDrawingRef.current = true;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        setHasDrawn(true);
        setErrorMsg(null);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawingRef.current) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const pt = getCanvasPoint(e);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawingRef.current) return;
        isDrawingRef.current = false;
        const canvas = canvasRef.current;
        if (canvas && canvas.hasPointerCapture(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
        }
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHasDrawn(false);
    };

    const handleAcceptOffer = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);

        if (!acceptedByName.trim() || acceptedByName.trim().length < 2) {
            setErrorMsg('Bitte geben Sie Ihren vollständigen Namen ein.');
            return;
        }
        if (!hasDrawn || !canvasRef.current) {
            setErrorMsg('Bitte unterschreiben Sie im Unterschriftsfeld mit Finger oder Maus.');
            return;
        }
        if (!acceptedTerms) {
            setErrorMsg('Bitte bestätigen Sie die verbindliche Annahme des Angebots.');
            return;
        }

        const dataUrl = canvasRef.current.toDataURL('image/png');
        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/offers/${offer._id}/accept`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token: signToken,
                    acceptedByName: acceptedByName.trim(),
                    acceptedTerms: true,
                    signatureDataUrl: dataUrl,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setErrorMsg(data.error || 'Die Annahme konnte nicht gespeichert werden.');
                setIsSubmitting(false);
                return;
            }
            setIsAccepted(true);
            setAcceptedAt(data.acceptedAt);
            setSignatureDataUrl(data.signatureDataUrl || dataUrl);
        } catch {
            setErrorMsg('Netzwerkfehler. Bitte versuchen Sie es erneut.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getSubtitle = () => {
        if (offer.viewingType === 'online_besichtigung') return 'Nach Online-Besichtigung';
        if (offer.viewingType === 'telefonische_beratung') return 'Nach telefonischer Beratung';
        return 'Nach Besichtigung vor Ort';
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = async () => {
        setIsGeneratingPdf(true);
        try {
            const safeNr = String(offer.offerNr || 'Angebot').replace(/[^a-zA-Z0-9_-]/g, '_');
            await downloadElementAsA4Pdf('offer-paper', `Angebot_${safeNr}.pdf`);
        } catch (err) {
            console.error('Offer PDF error:', err);
            window.print();
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    const fixedPrice = offer.pricing?.fixedPrice || 0;
    const taxMode = offer.pricing?.taxMode || 'inkl_mwst';
    const companyTaxId = offer.companyTaxId || BRAND.taxId;

    return (
        <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 flex flex-col items-center print:bg-white print:p-0 print:m-0">
            {/* Action Bar (Hidden on Print) */}
            <div className="w-full max-w-[210mm] flex flex-wrap justify-between items-center gap-3 mb-5 print:hidden">
                <div className="text-[#07261C]/80 text-sm flex items-center gap-2">
                    <ShieldCheck size={18} className="text-[#0F3D32]" />
                    <span>
                        Persönliches Angebot für <strong className="text-[#07261C]">{offer.customerName}</strong>
                    </span>
                </div>
                <div className="flex items-center gap-2.5">
                    {isAccepted && (
                        <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-1.5 rounded-lg text-xs font-extrabold">
                            <CheckCircle2 size={15} className="text-emerald-700" />
                            Digital angenommen
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={handleDownloadPdf}
                        disabled={isGeneratingPdf}
                        className="flex items-center gap-2 bg-gradient-to-r from-[#E5B842] to-[#D4AF37] hover:brightness-105 text-[#07261C] px-4 py-2 rounded-lg font-extrabold text-sm shadow-md transition cursor-pointer disabled:opacity-60"
                    >
                        {isGeneratingPdf ? (
                            <Loader2 size={17} className="animate-spin" />
                        ) : (
                            <Download size={17} />
                        )}
                        Als PDF herunterladen
                    </button>
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="flex items-center gap-1.5 bg-white hover:bg-gray-100 text-[#07261C] border border-gray-300 px-3 py-2 rounded-lg font-bold text-sm shadow-xs transition cursor-pointer"
                        title="Drucken"
                    >
                        <Printer size={16} />
                        <span className="hidden sm:inline">Drucken</span>
                    </button>
                </div>
            </div>

            {/* Confirmed Banner (Screen) */}
            {isAccepted && (
                <div className="w-full max-w-[210mm] mb-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm print:hidden">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <CheckCircle2 size={22} />
                        </div>
                        <div>
                            <h2 className="font-black text-emerald-950 text-base">
                                Vielen Dank! Ihr Angebot wurde verbindlich angenommen.
                            </h2>
                            <p className="text-xs text-emerald-900/80 mt-0.5">
                                Digital unterzeichnet von <strong>{acceptedByName}</strong>
                                {acceptedAt ? ` am ${new Date(acceptedAt).toLocaleString('de-DE')}` : ''}. Unser Team meldet sich zeitnah zur finalen Terminabstimmung.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Responsive Zoom Style for Preview */}
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                .a4-paper { zoom: 1; }
                @media (max-width: 1024px) { .a4-paper { zoom: 0.9; } }
                @media (max-width: 768px) { .a4-paper { zoom: 0.75; } }
                @media (max-width: 640px) { .a4-paper { zoom: 0.55; } }
                @media (max-width: 480px) { .a4-paper { zoom: 0.45; } }
                @media print { 
                    @page { margin: 0; size: A4; }
                    body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    .a4-paper { zoom: 0.93 !important; height: auto !important; min-height: auto !important; overflow: visible !important; } 
                }
            `,
                }}
            />

            <div
                id="offer-paper"
                className="a4-paper bg-white text-black shadow-2xl print:shadow-none print:m-0 relative overflow-hidden print:overflow-visible"
                style={{
                    width: '210mm',
                    minHeight: 'auto',
                    fontFamily: 'Arial, sans-serif',
                }}
            >
                <style
                    dangerouslySetInnerHTML={{
                        __html: `
                    #offer-paper { padding: 40px; }
                    @media print {
                        #offer-paper { padding: 10mm 10mm !important; }
                        .avoid-break-inside { page-break-inside: avoid; break-inside: avoid; }
                    }
                `,
                    }}
                />

                {/* WATERMARK (Screen only to prevent print/PDF ghosting) */}
                <div
                    data-pdf-watermark="true"
                    className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden print:hidden"
                >
                    <img
                        src={BRAND.logos.fullLight}
                        alt="Watermark"
                        style={{
                            width: '64%',
                            opacity: 0.055,
                            transform: 'translateY(8%)',
                        }}
                    />
                </div>

                <div className="relative z-10 flex flex-col h-full print:block">
                    {/* Header: Logo & Company (3-column grid so logo never overlaps offer number) */}
                    <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-4 border-b-4 border-[#D4AF37] pb-6 mb-8 print:pb-2 print:mb-4">
                        <div className="flex flex-col justify-start mt-1 z-10">
                            <p className="text-xs text-gray-600 leading-tight">
                                <strong className="text-sm text-[#07261C]">{BRAND.name}</strong>
                                <br />
                                {BRAND.tagline}
                                <br />
                                {BRAND.address.street}
                                <br />
                                {BRAND.address.postalCode} {BRAND.address.city}
                            </p>
                        </div>
                        <div className="flex justify-center items-start px-2">
                            <img
                                src={BRAND.logos.fullLight}
                                alt={BRAND.name}
                                className="h-16 w-auto object-contain drop-shadow-sm"
                            />
                        </div>
                        <div className="text-end z-10 space-y-0.5">
                            <h1 className="text-lg font-extrabold text-[#07261C] uppercase tracking-wider mb-1.5 whitespace-nowrap">
                                UMZUGSANGEBOT
                            </h1>
                            <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                <span className="text-[#5C7268]">Angebots-Nr.:</span>{' '}
                                <span className="text-[#07261C] text-sm font-black">{offer.offerNr}</span>
                            </p>
                            {companyTaxId && (
                                <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                    Steuer-Nr.: <span className="text-[#07261C]">{companyTaxId}</span>
                                </p>
                            )}
                            <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                <span className="text-[#5C7268]">Datum:</span>{' '}
                                <span className="text-[#07261C]">
                                    {new Date(offer.offerDate).toLocaleDateString(
                                        locale === 'de' ? 'de-DE' : 'en-US'
                                    )}
                                </span>
                            </p>
                            <p className="text-xs font-bold text-[#3B5248] whitespace-nowrap">
                                <span className="text-[#5C7268]">Gültig bis:</span>{' '}
                                <span className="text-[#07261C]">
                                    {new Date(offer.validUntil).toLocaleDateString(
                                        locale === 'de' ? 'de-DE' : 'en-US'
                                    )}
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Customer & Document Titles */}
                    <div className="mb-6 print:mb-3">
                        <h3 className="text-xs font-bold text-gray-400 uppercase mb-1 print:mb-0.5">
                            Kundeninformation (Rechnungsadresse)
                        </h3>
                        <div className="flex justify-between items-start bg-transparent p-4 print:p-2 rounded-lg border border-gray-100">
                            <div className="text-base font-bold text-gray-900 leading-relaxed">
                                {offer.customerName}
                                <br />
                                <span className="font-normal whitespace-pre-line text-gray-700">
                                    {offer.customerAddress}
                                    {offer.customerCity && (
                                        <>
                                            <br />
                                            {offer.customerCity}
                                        </>
                                    )}
                                </span>
                            </div>
                            <div className="text-end text-sm text-gray-600 space-y-1">
                                {offer.customerPhone && (
                                    <p className="whitespace-nowrap">
                                        <span className="text-gray-400 mr-2">Tel:</span>{' '}
                                        <span className="font-bold text-gray-900">{offer.customerPhone}</span>
                                    </p>
                                )}
                                {offer.customerEmail && (
                                    <p className="whitespace-nowrap">
                                        <span className="text-gray-400 mr-2">E-Mail:</span>{' '}
                                        <span className="font-bold text-gray-900">{offer.customerEmail}</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Umzugsdaten / Route */}
                    {(offer.fromAddress || offer.toAddress) && (
                        <div className="border-s-4 border-[#D4AF37] p-4 print:p-2.5 mb-6 print:mb-3 rounded-e-lg bg-[#FAF8F5]">
                            <div className="flex justify-between items-center mb-2 print:mb-1 border-b border-[#07261C]/15 pb-1.5">
                                <h3 className="text-xs font-bold text-[#07261C] uppercase flex items-center gap-2">
                                    <Truck size={14} className="text-[#D4AF37]" /> Umzugsdaten / Route
                                </h3>
                                <div className="flex items-center gap-4 text-xs font-semibold text-gray-700">
                                    {offer.moveDate && (
                                        <span>
                                            <span className="text-gray-500 font-normal">Termin: </span>
                                            <span className="text-gray-900 font-bold">
                                                {new Date(offer.moveDate).toLocaleDateString(
                                                    locale === 'de' ? 'de-DE' : 'en-US'
                                                )}
                                            </span>
                                        </span>
                                    )}
                                    {offer.distance && (
                                        <span>
                                            <span className="text-gray-500 font-normal">Strecke: </span>
                                            <span className="text-gray-900 font-bold">
                                                {offer.distance.includes('km')
                                                    ? offer.distance
                                                    : `ca. ${offer.distance} km`}
                                            </span>
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-2 print:gap-y-1 text-sm print:text-[13px] text-gray-800 pt-0.5">
                                <div className="flex flex-col border-b sm:border-b-0 border-[#07261C]/15 pb-1 sm:pb-0">
                                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                                        Beladeadresse (Auszug):
                                    </span>
                                    <span className="font-medium whitespace-pre-line text-gray-900">
                                        {offer.fromAddress || 'Keine Angabe'}
                                    </span>
                                    <span className="text-xs text-gray-600 mt-0.5 font-semibold">
                                        {offer.floorFrom ? `${offer.floorFrom}. OG` : 'EG/Erdgeschoss'} |{' '}
                                        {offer.elevatorFrom ? 'Mit Aufzug' : 'Ohne Aufzug'}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                                        Entladeadresse (Einzug):
                                    </span>
                                    <span className="font-medium whitespace-pre-line text-gray-900">
                                        {offer.toAddress || 'Keine Angabe'}
                                    </span>
                                    <span className="text-xs text-gray-600 mt-0.5 font-semibold">
                                        {offer.floorTo ? `${offer.floorTo}. OG` : 'EG/Erdgeschoss'} |{' '}
                                        {offer.elevatorTo ? 'Mit Aufzug' : 'Ohne Aufzug'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mb-5 print:mb-3 text-center">
                        <h2 className="text-lg font-black text-[#07261C] uppercase tracking-wide whitespace-nowrap">
                            Ihr persönliches Umzugsangebot
                        </h2>
                        <p className="text-[13px] text-[#B88F1D] font-bold mt-0.5">{getSubtitle()}</p>
                    </div>

                    <div className="mb-5 print:mb-3 text-[13px] text-[#1E2E27] leading-relaxed whitespace-pre-line">
                        {offer.greetingText}
                    </div>

                    {/* Two Column Layout for Services and Inventory */}
                    <div className="grid grid-cols-2 gap-8 print:gap-4 mb-8 print:mb-4">
                        <div>
                            <h4 className="font-bold text-[#07261C] uppercase text-sm mb-3 border-b-2 border-[#D4AF37]/40 pb-1">
                                Inkludierte Leistungen
                            </h4>
                            <ul className="text-sm text-gray-700 space-y-2">
                                {offer.includedServices?.map((service: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-2">
                                        <CheckCircle2
                                            size={16}
                                            className="text-[#D4AF37] flex-shrink-0 mt-0.5"
                                        />
                                        <span>{service}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-[#07261C] uppercase text-sm mb-3 border-b-2 border-[#D4AF37]/40 pb-1">
                                Inventarliste (Auszug)
                            </h4>
                            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                                {offer.inventoryList?.map((item: string, idx: number) => (
                                    <li key={idx}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Pricing Box */}
                    <div className="flex justify-end mb-6 print:mb-2 avoid-break-inside">
                        <div className="border-2 border-[#D4AF37] rounded-lg p-3 bg-[#FAF8F5] w-full max-w-[280px] shadow-sm">
                            <h5 className="font-bold text-lg text-[#07261C] mb-2">Ihr Festpreis</h5>
                            <div className="pt-2 border-t border-[#D4AF37]/30">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-xs text-gray-600 font-bold uppercase tracking-widest">
                                        Gesamt
                                    </span>
                                    <div className="text-end">
                                        <span className="text-2xl font-black text-[#07261C]">
                                            {fixedPrice.toFixed(2)} €
                                        </span>
                                        <p className="text-[10px] text-gray-500 mt-0.5 font-medium">
                                            {taxMode === 'inkl_mwst' ? 'inkl. 19% MwSt.' : 'zzgl. 19% MwSt.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Digital Signature Seal (Rendered directly on document & PDF once accepted) */}
                    {isAccepted && signatureDataUrl && (
                        <div className="mb-6 print:mb-3 p-4 rounded-xl border-2 border-emerald-600/35 bg-emerald-50/60 avoid-break-inside flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                                    ✓ Digitale Auftragsbestätigung
                                </p>
                                <p className="text-sm font-bold text-[#07261C] mt-1">
                                    Verbindlich angenommen von: {acceptedByName}
                                </p>
                                {acceptedAt && (
                                    <p className="text-xs text-gray-600 mt-0.5">
                                        Zeitstempel: {new Date(acceptedAt).toLocaleString('de-DE')}
                                    </p>
                                )}
                            </div>
                            <div className="bg-white border border-emerald-200 rounded-lg px-3 py-1.5 shrink-0">
                                <img
                                    src={signatureDataUrl}
                                    alt="Digitale Kundenunterschrift"
                                    className="h-14 w-auto max-w-[190px] object-contain"
                                />
                            </div>
                        </div>
                    )}

                    {/* Footer & Conditions */}
                    <div className="mt-auto pt-4 print:mt-0 print:pt-0">
                        <div className="bg-gray-50 p-4 print:p-2 rounded text-xs text-gray-600 space-y-2 print:space-y-1 border border-gray-100 mb-6 print:mb-2">
                            <p>
                                <strong>Hinweis:</strong> {offer.legalNote}
                            </p>
                            <p>
                                <strong>Bedingung:</strong> {offer.changeCondition}
                            </p>
                        </div>

                        <div className="mt-4 pt-4 print:mt-1 print:pt-1 border-t border-gray-200">
                            <div className="flex justify-between items-center bg-transparent p-4 print:p-2 print:py-1.5 rounded-lg border border-gray-200 text-xs print:text-[12px] text-gray-500">
                                <div>
                                    <h4 className="font-extrabold text-[#07261C] uppercase mb-2 text-sm">
                                        Bankverbindung
                                    </h4>
                                    <p className="font-bold text-gray-900 text-sm">
                                        {BRAND.bank.accountHolder}
                                    </p>
                                    <p className="font-bold text-gray-900 text-sm mb-2">
                                        {BRAND.bank.bankName}
                                    </p>
                                    <div className="font-mono bg-white border border-[#D4AF37]/50 py-2 px-3 rounded text-[#07261C] font-extrabold inline-block whitespace-nowrap text-xs tracking-wider shadow-sm">
                                        IBAN: {BRAND.bank.iban}
                                    </div>
                                </div>
                                <div className="text-end">
                                    <h4 className="font-extrabold text-gray-700 uppercase mb-2 print:mb-0.5 text-sm print:text-[14px]">
                                        Kontakt
                                    </h4>
                                    <p>
                                        Telefon:{' '}
                                        <span className="text-[#07261C] font-extrabold">
                                            {BRAND.phoneIntl}
                                        </span>
                                    </p>
                                    <p>
                                        E-Mail:{' '}
                                        <span className="text-[#07261C] font-extrabold">
                                            {BRAND.email}
                                        </span>
                                    </p>
                                    <p>
                                        Webseite:{' '}
                                        <span className="text-[#07261C] font-extrabold">
                                            www.{BRAND.websiteDomain}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Interactive Mobile & Desktop Digital Acceptance Box (Only if not accepted yet & valid token) */}
            {!isAccepted && canSign && (
                <section className="w-full max-w-[210mm] mt-8 bg-white rounded-2xl border-2 border-[#D4AF37]/60 shadow-xl p-6 sm:p-8 print:hidden">
                    <div className="flex items-start gap-3 mb-5">
                        <div className="w-11 h-11 rounded-xl bg-[#07261C] text-[#F5D77F] flex items-center justify-center shrink-0">
                            <PenTool size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-[#07261C]">
                                Angebot jetzt online annehmen
                            </h2>
                            <p className="text-sm text-gray-600 mt-0.5">
                                Bequem direkt am Handy oder PC unterschreiben – kein Ausdrucken nötig.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleAcceptOffer} className="space-y-5">
                        <div>
                            <label
                                htmlFor="accepted-by-name"
                                className="block text-xs font-extrabold uppercase tracking-wider text-[#07261C] mb-1.5"
                            >
                                Vollständiger Name (Vor- und Nachname) *
                            </label>
                            <input
                                id="accepted-by-name"
                                type="text"
                                required
                                value={acceptedByName}
                                onChange={(e) => setAcceptedByName(e.target.value)}
                                placeholder="Max Mustermann"
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F3D32] focus:ring-2 focus:ring-[#D4AF37]/40 outline-none text-sm font-semibold text-[#07261C]"
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs font-extrabold uppercase tracking-wider text-[#07261C]">
                                    Ihre Unterschrift (mit Finger oder Maus zeichnen) *
                                </label>
                                <button
                                    type="button"
                                    onClick={clearSignature}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-red-600 transition cursor-pointer"
                                >
                                    <RotateCcw size={13} />
                                    Zurücksetzen
                                </button>
                            </div>
                            <div className="relative rounded-xl border-2 border-dashed border-[#0F3D32]/35 bg-[#FAF8F5] overflow-hidden">
                                <canvas
                                    ref={canvasRef}
                                    width={680}
                                    height={180}
                                    onPointerDown={handlePointerDown}
                                    onPointerMove={handlePointerMove}
                                    onPointerUp={handlePointerUp}
                                    onPointerCancel={handlePointerUp}
                                    className="w-full h-40 sm:h-44 touch-none cursor-crosshair block"
                                />
                                {!hasDrawn && (
                                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-400">
                                        Hier unterschreiben …
                                    </div>
                                )}
                            </div>
                        </div>

                        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-gray-200 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={acceptedTerms}
                                onChange={(e) => setAcceptedTerms(e.target.checked)}
                                className="mt-1 w-4 h-4 accent-[#0F3D32] rounded cursor-pointer"
                            />
                            <span className="text-xs text-gray-700 leading-relaxed">
                                Ich nehme das Umzugsangebot <strong>{offer.offerNr}</strong> zum vereinbarten
                                Festpreis von <strong>{fixedPrice.toFixed(2)} €</strong> verbindlich an und
                                akzeptiere die AGB von {BRAND.name}.
                            </span>
                        </label>

                        {errorMsg && (
                            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                                <AlertCircle size={16} className="shrink-0" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#0F3D32] to-[#07261C] hover:brightness-110 text-[#F5D77F] font-black text-sm sm:text-base shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Wird verbindlich bestätigt …
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={18} />
                                    Angebot verbindlich annehmen
                                </>
                            )}
                        </button>
                    </form>
                </section>
            )}
        </div>
    );
}
