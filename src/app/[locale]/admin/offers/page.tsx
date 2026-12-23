'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    CheckCircle2,
    Clock,
    BellRing,
    MessageCircle,
    ExternalLink,
    Copy,
    FileText,
    CalendarPlus,
    PlusCircle,
    RefreshCw,
    AlertTriangle,
    PenTool,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

interface OfferItem {
    _id: string;
    requestId: string;
    offerNr: string;
    offerDate: string;
    validUntil: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    fromAddress?: string;
    toAddress?: string;
    moveDate?: string;
    pricing?: { fixedPrice?: number; taxMode?: string };
    status?: 'draft' | 'sent' | 'accepted' | 'declined';
    acceptToken?: string;
    acceptedAt?: string;
    acceptedByName?: string;
    signatureDataUrl?: string;
    lastFollowUpAt?: string;
    followUpCount?: number;
    createdAt: string;
}

type FilterTab = 'all' | 'followup' | 'accepted' | 'open';

function formatEur(val: number): string {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val || 0);
}

function hoursSince(isoDate?: string): number {
    if (!isoDate) return 0;
    return (Date.now() - new Date(isoDate).getTime()) / (1000 * 60 * 60);
}

function isFollowUpDue(offer: OfferItem): boolean {
    if (offer.status === 'accepted' || offer.status === 'declined') return false;
    const referenceDate = offer.lastFollowUpAt || offer.createdAt || offer.offerDate;
    return hoursSince(referenceDate) >= 48;
}

export default function AdminOffersFollowUpPage() {
    const params = useParams();
    const locale = (params?.locale as string) || 'de';

    const [offers, setOffers] = useState<OfferItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<FilterTab>('all');
    const [toast, setToast] = useState<{ type: 'success' | 'warning' | 'error'; text: string } | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const showToast = (type: 'success' | 'warning' | 'error', text: string) => {
        setToast({ type, text });
        setTimeout(() => {
            setToast((prev) => (prev?.text === text ? null : prev));
        }, 3600);
    };

    const loadOffers = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/offers');
            const data = await res.json();
            if (data.success && Array.isArray(data.offers)) {
                setOffers(data.offers);
            }
        } catch (err) {
            console.error('Failed to load offers:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOffers();
    }, []);

    const stats = useMemo(() => {
        const accepted = offers.filter((o) => o.status === 'accepted').length;
        const due = offers.filter((o) => isFollowUpDue(o)).length;
        const open = offers.filter((o) => o.status !== 'accepted' && o.status !== 'declined').length;
        return { total: offers.length, accepted, due, open };
    }, [offers]);

    const filteredOffers = useMemo(() => {
        if (tab === 'followup') return offers.filter((o) => isFollowUpDue(o));
        if (tab === 'accepted') return offers.filter((o) => o.status === 'accepted');
        if (tab === 'open') return offers.filter((o) => o.status !== 'accepted' && o.status !== 'declined');
        return offers;
    }, [offers, tab]);

    const buildSignLink = (offer: OfferItem, useLocalOrigin: boolean) => {
        const base =
            useLocalOrigin && typeof window !== 'undefined'
                ? window.location.origin
                : BRAND.websiteUrl;
        const tokenParam = offer.acceptToken ? `?token=${encodeURIComponent(offer.acceptToken)}` : '';
        return `${base}/${locale}/angebot/${offer._id}${tokenParam}`;
    };

    const handleCopyLink = async (offer: OfferItem) => {
        const url = buildSignLink(offer, true);
        try {
            await navigator.clipboard.writeText(url);
            showToast('success', `Signatur-Link für ${offer.offerNr} kopiert!`);
        } catch {
            window.open(url, '_blank');
        }
    };

    const handleWhatsAppFollowUp = async (offer: OfferItem) => {
        setBusyId(offer._id);
        try {
            const res = await fetch(`/api/offers/${offer._id}/followup`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setOffers((prev) =>
                    prev.map((item) =>
                        item._id === offer._id
                            ? {
                                  ...item,
                                  lastFollowUpAt: data.lastFollowUpAt,
                                  followUpCount: data.followUpCount,
                              }
                            : item
                    )
                );
            }
        } catch (err) {
            console.error('Follow-up log error:', err);
        } finally {
            setBusyId(null);
        }

        const priceText = formatEur(offer.pricing?.fixedPrice || 0);
        const publicLink = buildSignLink(offer, false);
        const message =
            `Guten Tag ${offer.customerName},\n\n` +
            `wir wollten kurz nachfragen, ob Sie noch Fragen zu unserem Umzugsangebot ${offer.offerNr} (${priceText}) haben.\n` +
            `Falls alles passt, können Sie das Angebot direkt hier bequem am Handy annehmen:\n${publicLink}\n\n` +
            `Wir reservieren Ihren Wunschtermin gerne für Sie!\n\n` +
            `Herzliche Grüße\nIhr Team von ${BRAND.name}`;

        let phone = (offer.customerPhone || '').replace(/[^0-9+]/g, '');
        if (phone.startsWith('0')) phone = '+49' + phone.substring(1);

        if (phone) {
            window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
            showToast('success', `Nachfassen für ${offer.offerNr} protokolliert & WhatsApp geöffnet.`);
        } else {
            await navigator.clipboard.writeText(message).catch(() => {});
            showToast('warning', `Keine Telefonnummer hinterlegt – Nachfass-Text wurde kopiert.`);
        }
    };

    return (
        <div className="p-5 sm:p-8 max-w-7xl mx-auto space-y-6">
            {toast && (
                <div
                    role="alert"
                    className={`fixed top-5 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-2xl border text-sm font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-3 ${
                        toast.type === 'success'
                            ? 'bg-[#07261C] text-[#F5D77F] border-[#D4AF37]/60'
                            : toast.type === 'warning'
                            ? 'bg-amber-600 text-white border-amber-400'
                            : 'bg-red-600 text-white border-red-400'
                    }`}
                >
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={17} className="text-[#34D399] shrink-0" />
                    ) : (
                        <AlertTriangle size={17} className="shrink-0" />
                    )}
                    <span>{toast.text}</span>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0F3D32]">
                        Angebote · Online-Signatur · Nachfassen
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#0A241C] mt-1">
                        Angebote &amp; Nachfassen
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Verfolgen Sie digitale Unterschriften und fassen Sie offene Angebote nach 48 Stunden mit 1 Klick nach.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <button
                        type="button"
                        onClick={loadOffers}
                        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-muted text-[#0A241C] border border-border font-bold text-sm shadow-xs transition cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                        Aktualisieren
                    </button>
                    <Link
                        href={`/${locale}/admin/offer`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B842] to-[#D4AF37] hover:brightness-105 text-[#07261C] font-black text-sm shadow-md transition"
                    >
                        <PlusCircle size={17} />
                        Neues Angebot
                    </Link>
                </div>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-border shadow-xs">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                        Angebote gesamt
                    </span>
                    <p className="text-2xl font-black text-[#0A241C] mt-1">{stats.total}</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                        Online angenommen
                    </span>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{stats.accepted}</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-amber-300 shadow-xs">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                        Nachfassen fällig (&gt;48h)
                    </span>
                    <p className="text-2xl font-black text-amber-700 mt-1">{stats.due}</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-border shadow-xs">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                        Noch offen
                    </span>
                    <p className="text-2xl font-black text-[#0A241C] mt-1">{stats.open}</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
                {(
                    [
                        { id: 'all', label: `Alle (${stats.total})` },
                        { id: 'followup', label: `Nachfassen fällig (${stats.due})` },
                        { id: 'accepted', label: `Angenommen (${stats.accepted})` },
                        { id: 'open', label: `Offen (${stats.open})` },
                    ] as Array<{ id: FilterTab; label: string }>
                ).map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                            tab === item.id
                                ? 'bg-[#07261C] text-[#F5D77F] shadow-sm'
                                : 'bg-white text-[#0A241C] border border-border hover:bg-muted'
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {/* Offers List */}
            {loading ? (
                <div className="bg-white rounded-2xl border border-border p-10 text-center text-sm text-muted-foreground">
                    Angebote werden geladen …
                </div>
            ) : filteredOffers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-border p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-[#0A241C]">Keine Angebote in dieser Ansicht.</p>
                    <p className="text-xs text-muted-foreground">
                        Erstellen Sie ein Angebot, um den Online-Signatur-Link und die Nachfass-Automatik zu testen.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOffers.map((offer) => {
                        const accepted = offer.status === 'accepted';
                        const due = isFollowUpDue(offer);
                        const daysOpen = Math.floor(hoursSince(offer.createdAt || offer.offerDate) / 24);
                        const expired =
                            !accepted && offer.validUntil && new Date(offer.validUntil) < new Date();
                        const price = offer.pricing?.fixedPrice || 0;

                        return (
                            <div
                                key={offer._id}
                                className={`bg-white rounded-2xl border p-5 shadow-xs transition ${
                                    accepted
                                        ? 'border-emerald-300/90'
                                        : due
                                        ? 'border-amber-300'
                                        : 'border-border'
                                }`}
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    {/* Left Details */}
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-black text-sm text-[#0F3D32]">
                                                {offer.offerNr}
                                            </span>
                                            {accepted ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">
                                                    <CheckCircle2 size={12} /> Online angenommen
                                                </span>
                                            ) : due ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-900">
                                                    <BellRing size={12} /> Nachfassen fällig (vor {daysOpen} Tag
                                                    {daysOpen === 1 ? '' : 'en'})
                                                </span>
                                            ) : expired ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-red-100 text-red-700">
                                                    <AlertTriangle size={12} /> Abgelaufen
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700">
                                                    <Clock size={12} /> Gesendet · Offen
                                                </span>
                                            )}

                                            {(offer.followUpCount || 0) > 0 && !accepted && (
                                                <span className="text-[11px] font-bold text-muted-foreground">
                                                    · {offer.followUpCount}× nachgefasst
                                                    {offer.lastFollowUpAt
                                                        ? ` (zuletzt ${new Date(
                                                              offer.lastFollowUpAt
                                                          ).toLocaleDateString('de-DE')})`
                                                        : ''}
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="font-extrabold text-base text-[#0A241C]">
                                            {offer.customerName}{' '}
                                            <span className="text-[#0F3D32] font-black ml-2">
                                                {formatEur(price)}
                                            </span>
                                        </h2>

                                        <p className="text-xs text-muted-foreground">
                                            {offer.fromAddress || '—'} → {offer.toAddress || '—'}
                                            {offer.moveDate
                                                ? ` · Wunschtermin: ${new Date(
                                                      offer.moveDate
                                                  ).toLocaleDateString('de-DE')}`
                                                : ''}
                                        </p>

                                        {accepted && (
                                            <div className="mt-2 inline-flex items-center gap-3 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
                                                <PenTool size={14} className="text-emerald-700 shrink-0" />
                                                <div className="text-xs text-emerald-950">
                                                    Unterschrieben von <strong>{offer.acceptedByName}</strong>
                                                    {offer.acceptedAt
                                                        ? ` am ${new Date(offer.acceptedAt).toLocaleString(
                                                              'de-DE'
                                                          )}`
                                                        : ''}
                                                </div>
                                                {offer.signatureDataUrl && (
                                                    <img
                                                        src={offer.signatureDataUrl}
                                                        alt="Unterschrift"
                                                        className="h-8 w-auto bg-white rounded border border-emerald-200 px-1.5"
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Right Action Buttons */}
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <a
                                            href={buildSignLink(offer, true)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] hover:bg-muted text-[#0A241C] border border-border transition"
                                            title="Kundenansicht mit Online-Signatur öffnen"
                                        >
                                            <ExternalLink size={14} className="text-[#0F3D32]" />
                                            Kundenansicht
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyLink(offer)}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] hover:bg-muted text-[#0A241C] border border-border transition cursor-pointer"
                                            title="Signatur-Link kopieren"
                                        >
                                            <Copy size={14} className="text-[#B88F1D]" />
                                            Link
                                        </button>

                                        {!accepted ? (
                                            <button
                                                type="button"
                                                disabled={busyId === offer._id}
                                                onClick={() => handleWhatsAppFollowUp(offer)}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#25D366] hover:bg-[#1FB858] text-white shadow-sm transition cursor-pointer disabled:opacity-60"
                                            >
                                                <MessageCircle size={14} />
                                                Nachfassen (WhatsApp)
                                            </button>
                                        ) : (
                                            <>
                                                <Link
                                                    href={`/${locale}/admin/calendar?offer_id=${offer._id}`}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#07261C] hover:bg-[#0F3D32] text-[#F5D77F] shadow-sm transition"
                                                >
                                                    <CalendarPlus size={14} />
                                                    Im Kalender planen
                                                </Link>
                                                <Link
                                                    href={`/${locale}/invoice?request_id=${encodeURIComponent(
                                                        offer.requestId || ''
                                                    )}`}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#E5B842] to-[#D4AF37] hover:brightness-105 text-[#07261C] shadow-sm transition"
                                                >
                                                    <FileText size={14} />
                                                    Als Rechnung →
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
