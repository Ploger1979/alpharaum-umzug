'use client';

import React from 'react';
import { CheckCircle2, Printer, Truck } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function ClientOfferPage({ offer, locale }: { offer: any, locale: string }) {
    
    const getSubtitle = () => {
        if (offer.viewingType === 'online_besichtigung') return 'Nach Online-Besichtigung';
        if (offer.viewingType === 'telefonische_beratung') return 'Nach telefonischer Beratung';
        return 'Nach Besichtigung vor Ort';
    };

    const handlePrint = () => {
        window.print();
    };

    const fixedPrice = offer.pricing?.fixedPrice || 0;
    const taxMode = offer.pricing?.taxMode || 'inkl_mwst';
    const companyTaxId = offer.companyTaxId || BRAND.taxId;

    return (
        <div className="min-h-screen bg-[#F6F8FB] py-8 px-4 flex flex-col items-center print:bg-white print:p-0 print:m-0">
            {/* Action Bar (Hidden on Print) */}
            <div className="w-full max-w-[210mm] flex justify-between items-center mb-6 print:hidden">
                <div className="text-[#0B2742]/75 text-sm">
                    Sicheres Angebot für <strong className="text-[#0B2742]">{offer.customerName}</strong>
                </div>
                <button 
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-[#D7A33D] hover:bg-[#C28D28] text-[#0B2742] px-4 py-2 rounded-lg font-bold shadow-md transition-colors"
                >
                    <Printer size={18} />
                    Als PDF speichern / Drucken
                </button>
            </div>

            {/* Responsive Zoom Style for Preview */}
            <style dangerouslySetInnerHTML={{ __html: `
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
                <style dangerouslySetInnerHTML={{ __html: `
                    #offer-paper { padding: 40px; }
                    @media print {
                    #offer-paper { padding: 10mm 10mm !important; }
                        .avoid-break-inside { page-break-inside: avoid; break-inside: avoid; }
                    }
                `}} />
                
                {/* WATERMARK */}
                <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden print:overflow-visible">
                    <img
                        src={BRAND.logos.emblemLight}
                        alt="Watermark"
                        style={{
                            width: '62%',
                            opacity: 0.06,
                            filter: 'grayscale(20%)',
                            transform: 'translateY(12%)',
                        }}
                    />
                </div>

                {/* Wrap content in flex-col for screen (to push footer down), but block for print (for natural page breaks) */}
                <div className="relative z-10 flex flex-col h-full print:block">
                    {/* Header: Logo & Company */}
                    <div className="relative flex justify-between items-start border-b-4 border-[#D7A33D] pb-6 mb-8 print:pb-2 print:mb-4">
                        <div className="flex flex-col justify-start mt-2 z-10">
                            <p className="text-xs text-gray-600 leading-tight">
                                <strong className="text-sm text-[#0B2742]">{BRAND.name}</strong><br />
                                {BRAND.tagline}<br />
                                {BRAND.address.street}<br />
                                {BRAND.address.city}
                            </p>
                        </div>
                        <div className="absolute left-1/2 -translate-x-1/2 top-0 flex justify-center items-start">
                            <img src={BRAND.logos.fullLight} alt={BRAND.name} className="h-28 w-auto object-contain drop-shadow-sm" />
                        </div>
                        <div className="text-end z-10">
                            <h1 className="text-xl font-extrabold text-[#0B2742] uppercase tracking-wider mb-2 whitespace-nowrap">UMZUGSANGEBOT</h1>
                            <p className="text-sm font-bold text-gray-600 whitespace-nowrap"><span className="text-[#0B2742]">Angebots-Nr.:</span> <span className="text-black text-lg">{offer.offerNr}</span></p>
                            {companyTaxId && <p className="text-sm font-bold text-[#0B2742] whitespace-nowrap">Steuer-Nr.: <span className="text-black">{companyTaxId}</span></p>}
                            <p className="text-sm font-bold text-gray-600 whitespace-nowrap"><span className="text-[#0B2742]">Datum:</span> <span className="text-black">{new Date(offer.offerDate).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span></p>
                            <p className="text-sm font-bold text-gray-600 whitespace-nowrap"><span className="text-[#0B2742]">Gültig bis:</span> <span className="text-black">{new Date(offer.validUntil).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span></p>
                        </div>
                    </div>

                    {/* Customer & Document Titles */}
                    <div className="mb-6 print:mb-3">
                        <h3 className="text-xs font-bold text-gray-400 uppercase mb-1 print:mb-0.5">Kundeninformation (Rechnungsadresse)</h3>
                        <div className="flex justify-between items-start bg-transparent p-4 print:p-2 rounded-lg border border-gray-100">
                            <div className="text-base font-bold text-gray-900 leading-relaxed">
                                {offer.customerName}<br />
                                <span className="font-normal whitespace-pre-line text-gray-700">
                                    {offer.customerAddress}
                                    {offer.customerCity && <><br />{offer.customerCity}</>}
                                </span>
                            </div>
                            <div className="text-end text-sm text-gray-600 space-y-1">
                                {offer.customerPhone && <p className="whitespace-nowrap"><span className="text-gray-400 mr-2">Tel:</span> <span className="font-bold text-gray-900">{offer.customerPhone}</span></p>}
                                {offer.customerEmail && <p className="whitespace-nowrap"><span className="text-gray-400 mr-2">E-Mail:</span> <span className="font-bold text-gray-900">{offer.customerEmail}</span></p>}
                            </div>
                        </div>
                    </div>

                    {/* Umzugsdaten / Route (Von -> Nach) */}
                    {(offer.fromAddress || offer.toAddress) && (
                        <div className="border-s-4 border-[#D7A33D] p-4 print:p-2.5 mb-6 print:mb-3 rounded-e-lg bg-[#F6F8FB]">
                            <div className="flex justify-between items-center mb-2 print:mb-1 border-b border-[#0B2742]/15 pb-1.5">
                                <h3 className="text-xs font-bold text-[#0B2742] uppercase flex items-center gap-2">
                                    <Truck size={14} className="text-[#D7A33D]" /> Umzugsdaten / Route
                                </h3>
                                <div className="flex items-center gap-4 text-xs font-semibold text-gray-700">
                                    {offer.moveDate && (
                                        <span>
                                            <span className="text-gray-500 font-normal">Termin: </span>
                                            <span className="text-gray-900 font-bold">{new Date(offer.moveDate).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US')}</span>
                                        </span>
                                    )}
                                    {offer.distance && (
                                        <span>
                                            <span className="text-gray-500 font-normal">Strecke: </span>
                                            <span className="text-gray-900 font-bold">{offer.distance.includes('km') ? offer.distance : `ca. ${offer.distance} km`}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-2 print:gap-y-1 text-sm print:text-[13px] text-gray-800 pt-0.5">
                                <div className="flex flex-col border-b sm:border-b-0 border-[#0B2742]/15 pb-1 sm:pb-0">
                                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Beladeadresse (Auszug):</span>
                                    <span className="font-medium whitespace-pre-line text-gray-900">{offer.fromAddress || 'Keine Angabe'}</span>
                                    <span className="text-xs text-gray-600 mt-0.5 font-semibold">
                                        {offer.floorFrom ? `${offer.floorFrom}. OG` : 'EG/Erdgeschoss'} | {offer.elevatorFrom ? 'Mit Aufzug' : 'Ohne Aufzug'}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">Entladeadresse (Einzug):</span>
                                    <span className="font-medium whitespace-pre-line text-gray-900">{offer.toAddress || 'Keine Angabe'}</span>
                                    <span className="text-xs text-gray-600 mt-0.5 font-semibold">
                                        {offer.floorTo ? `${offer.floorTo}. OG` : 'EG/Erdgeschoss'} | {offer.elevatorTo ? 'Mit Aufzug' : 'Ohne Aufzug'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mb-6 print:mb-3 text-center">
                        <h2 className="text-2xl font-bold text-[#0B2742] uppercase tracking-wide">Ihr persönliches Umzugsangebot</h2>
                        <p className="text-[#D7A33D] font-bold">{getSubtitle()}</p>
                    </div>

                    <div className="mb-6 print:mb-3 text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                        {offer.greetingText}
                    </div>

                    {/* Two Column Layout for Services and Inventory */}
                    <div className="grid grid-cols-2 gap-8 print:gap-4 mb-8 print:mb-4">
                        <div>
                            <h4 className="font-bold text-[#0B2742] uppercase text-sm mb-3 border-b-2 border-[#D7A33D]/40 pb-1">Inkludierte Leistungen</h4>
                            <ul className="text-sm text-gray-700 space-y-2">
                                {offer.includedServices?.map((service: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-2">
                                        <CheckCircle2 size={16} className="text-[#D7A33D] flex-shrink-0 mt-0.5" />
                                        <span>{service}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-[#0B2742] uppercase text-sm mb-3 border-b-2 border-[#D7A33D]/40 pb-1">Inventarliste (Auszug)</h4>
                            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                                {offer.inventoryList?.map((item: string, idx: number) => (
                                    <li key={idx}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Pricing Box */}
                    <div className="flex justify-end mb-8 print:mb-2 avoid-break-inside">
                        <div className="border-2 border-[#D7A33D] rounded-lg p-3 bg-[#F6F8FB] w-full max-w-[280px] shadow-sm">
                            <h5 className="font-bold text-lg text-[#0B2742] mb-2">Ihr Festpreis</h5>
                            <div className="pt-2 border-t border-[#D7A33D]/30">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-xs text-gray-600 font-bold uppercase tracking-widest">Gesamt</span>
                                    <div className="text-end">
                                        <span className="text-2xl font-black text-[#0B2742]">{fixedPrice.toFixed(2)} €</span>
                                        <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{taxMode === 'inkl_mwst' ? 'inkl. 19% MwSt.' : 'zzgl. 19% MwSt.'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer & Conditions */}
                    {/* Footer & Conditions - mt-auto pushes to bottom on screen */}
                    <div className="mt-auto pt-6 print:mt-0 print:pt-0">
                        <div className="bg-gray-50 p-4 print:p-2 rounded text-xs text-gray-600 space-y-2 print:space-y-1 border border-gray-100 mb-6 print:mb-2">
                            <p><strong>Hinweis:</strong> {offer.legalNote}</p>
                            <p><strong>Bedingung:</strong> {offer.changeCondition}</p>
                            <p className="pt-2 font-medium text-gray-800">
                                Zur Bestätigung des Angebots oder bei Fragen antworten Sie einfach auf diese Nachricht oder kontaktieren Sie uns telefonisch.
                            </p>
                        </div>

                        {/* Footer Info matches InvoiceGenerator */}
                        <div className="mt-6 pt-6 print:mt-1 print:pt-1 border-t border-gray-200">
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
                                    <h4 className="font-extrabold text-gray-700 uppercase mb-2 print:mb-0.5 text-sm print:text-[14px]">Kontakt</h4>
                                    <p>Telefon: <span className="text-[#0B2742] font-extrabold">{BRAND.phoneIntl}</span></p>
                                    <p>E-Mail: <span className="text-[#0B2742] font-extrabold">{BRAND.email}</span></p>
                                    <p>Webseite: <span className="text-[#0B2742] font-extrabold">www.{BRAND.websiteDomain}</span></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
