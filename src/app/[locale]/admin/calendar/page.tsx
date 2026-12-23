'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Plus,
    Truck,
    Users,
    Clock,
    MapPin,
    Phone,
    CheckCircle2,
    AlertTriangle,
    Trash2,
    Sparkles,
    X,
} from 'lucide-react';

type DispatchStatus = 'geplant' | 'bestaetigt' | 'unterwegs' | 'erledigt' | 'storniert';

interface DispatchJobItem {
    _id: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    customerName: string;
    customerPhone: string;
    fromAddress: string;
    toAddress: string;
    vehicle: string;
    crew: string[];
    status: DispatchStatus;
    price: number;
    notes: string;
    requestId?: string;
    offerId?: string;
}

interface UnscheduledOffer {
    _id: string;
    requestId?: string;
    offerNr: string;
    customerName: string;
    customerPhone?: string;
    fromAddress?: string;
    toAddress?: string;
    moveDate?: string;
    pricing?: { fixedPrice?: number };
}

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const VEHICLES = ['Sprinter 3,5t', 'LKW 7,5t', 'Sprinter + LKW', 'Besichtigung / Beratung'];

const STATUS_META: Record<
    DispatchStatus,
    { label: string; pill: string; dot: string }
> = {
    geplant: {
        label: 'Geplant',
        pill: 'bg-amber-100 text-amber-900 border-amber-300',
        dot: 'bg-amber-500',
    },
    bestaetigt: {
        label: 'Bestätigt',
        pill: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        dot: 'bg-emerald-600',
    },
    unterwegs: {
        label: 'Unterwegs',
        pill: 'bg-blue-100 text-blue-900 border-blue-300',
        dot: 'bg-blue-600',
    },
    erledigt: {
        label: 'Erledigt',
        pill: 'bg-slate-100 text-slate-700 border-slate-300',
        dot: 'bg-slate-500',
    },
    storniert: {
        label: 'Storniert',
        pill: 'bg-red-100 text-red-700 border-red-200',
        dot: 'bg-red-500',
    },
};

function toDateKey(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function toMonthKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatEur(val: number): string {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val || 0);
}

function CalendarWorkspace() {
    const searchParams = useSearchParams();
    const prefillOfferId = searchParams.get('offer_id');

    const todayKey = useMemo(() => toDateKey(new Date()), []);
    const [currentMonth, setCurrentMonth] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [selectedDate, setSelectedDate] = useState<string>(todayKey);

    const [jobs, setJobs] = useState<DispatchJobItem[]>([]);
    const [unscheduledOffers, setUnscheduledOffers] = useState<UnscheduledOffer[]>([]);
    const [userRole, setUserRole] = useState<string>('admin');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ text: string; warn?: boolean } | null>(null);

    // Add / Edit Form State
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState(todayKey);
    const [startTime, setStartTime] = useState('08:00');
    const [endTime, setEndTime] = useState('14:00');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [fromAddress, setFromAddress] = useState('');
    const [toAddress, setToAddress] = useState('');
    const [vehicle, setVehicle] = useState(VEHICLES[0]);
    const [crewInput, setCrewInput] = useState('Mustapha');
    const [status, setStatus] = useState<DispatchStatus>('bestaetigt');
    const [price, setPrice] = useState('');
    const [notes, setNotes] = useState('');
    const [linkedOfferId, setLinkedOfferId] = useState('');
    const [linkedRequestId, setLinkedRequestId] = useState('');
    const [saving, setSaving] = useState(false);

    const notify = (text: string, warn = false) => {
        setToast({ text, warn });
        setTimeout(() => setToast(null), 4200);
    };

    const monthKey = useMemo(() => toMonthKey(currentMonth), [currentMonth]);

    const loadCalendar = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/dispatch?month=${monthKey}`);
            const data = await res.json();
            if (data.success) {
                setJobs(data.jobs || []);
                setUnscheduledOffers(data.unscheduledOffers || []);
                if (data.role) setUserRole(data.role);
            }
        } catch (err) {
            console.error('Failed to load calendar:', err);
        } finally {
            setLoading(false);
        }
    }, [monthKey]);

    useEffect(() => {
        loadCalendar();
    }, [loadCalendar]);

    const prefillFromOffer = useCallback((off: UnscheduledOffer) => {
        const moveDateKey =
            off.moveDate && /^\d{4}-\d{2}-\d{2}/.test(off.moveDate)
                ? off.moveDate.slice(0, 10)
                : todayKey;
        setEditingId(null);
        setTitle(`Umzug – ${off.customerName} (${off.offerNr})`);
        setDate(moveDateKey);
        setSelectedDate(moveDateKey);
        setStartTime('08:00');
        setEndTime('15:00');
        setCustomerName(off.customerName || '');
        setCustomerPhone(off.customerPhone || '');
        setFromAddress(off.fromAddress || '');
        setToAddress(off.toAddress || '');
        setVehicle(VEHICLES[0]);
        setCrewInput('Mustapha');
        setStatus('bestaetigt');
        setPrice(off.pricing?.fixedPrice ? String(off.pricing.fixedPrice) : '');
        setNotes(`Aus online bestätigtem Angebot ${off.offerNr}`);
        setLinkedOfferId(off._id);
        setLinkedRequestId(off.requestId || '');
        setShowForm(true);
    }, [todayKey]);

    // Auto-open prefilled form when navigating from Angebote & Nachfassen with ?offer_id=...
    useEffect(() => {
        if (!prefillOfferId || unscheduledOffers.length === 0) return;
        const match = unscheduledOffers.find((o) => o._id === prefillOfferId);
        if (match) {
            prefillFromOffer(match);
        }
    }, [prefillOfferId, unscheduledOffers, prefillFromOffer]);

    const openNewForm = (targetDate: string) => {
        setEditingId(null);
        setTitle('');
        setDate(targetDate);
        setStartTime('08:00');
        setEndTime('14:00');
        setCustomerName('');
        setCustomerPhone('');
        setFromAddress('');
        setToAddress('');
        setVehicle(VEHICLES[0]);
        setCrewInput('Mustapha');
        setStatus('bestaetigt');
        setPrice('');
        setNotes('');
        setLinkedOfferId('');
        setLinkedRequestId('');
        setShowForm(true);
    };

    const openEditForm = (job: DispatchJobItem) => {
        setEditingId(job._id);
        setTitle(job.title);
        setDate(job.date);
        setStartTime(job.startTime || '08:00');
        setEndTime(job.endTime || '14:00');
        setCustomerName(job.customerName || '');
        setCustomerPhone(job.customerPhone || '');
        setFromAddress(job.fromAddress || '');
        setToAddress(job.toAddress || '');
        setVehicle(job.vehicle || VEHICLES[0]);
        setCrewInput((job.crew || []).join(', '));
        setStatus(job.status);
        setPrice(job.price ? String(job.price) : '');
        setNotes(job.notes || '');
        setLinkedOfferId(job.offerId || '');
        setLinkedRequestId(job.requestId || '');
        setShowForm(true);
    };

    const handleSaveJob = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !date) return;

        setSaving(true);
        const payload = {
            title: title.trim(),
            date,
            startTime,
            endTime,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            fromAddress: fromAddress.trim(),
            toAddress: toAddress.trim(),
            vehicle,
            crew: crewInput
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            status,
            price: Number(price) || 0,
            notes: notes.trim(),
            offerId: linkedOfferId,
            requestId: linkedRequestId,
        };

        try {
            const url = editingId ? `/api/dispatch/${editingId}` : '/api/dispatch';
            const method = editingId ? 'PATCH' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                notify(data.error || 'Fehler beim Speichern.', true);
                return;
            }

            setShowForm(false);
            setSelectedDate(date);
            await loadCalendar();

            if (data.conflictWarning) {
                notify(`Gespeichert – ⚠️ ${data.conflictWarning}`, true);
            } else {
                notify(editingId ? 'Einsatz aktualisiert!' : 'Neuer Einsatz im Kalender gespeichert!');
            }
        } catch {
            notify('Netzwerkfehler beim Speichern.', true);
        } finally {
            setSaving(false);
        }
    };

    const handleQuickStatus = async (job: DispatchJobItem, nextStatus: DispatchStatus) => {
        try {
            const res = await fetch(`/api/dispatch/${job._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: nextStatus }),
            });
            const data = await res.json();
            if (data.success) {
                setJobs((prev) =>
                    prev.map((item) => (item._id === job._id ? { ...item, status: nextStatus } : item))
                );
                notify(`Status geändert: ${STATUS_META[nextStatus].label}`);
            }
        } catch {
            notify('Status konnte nicht geändert werden.', true);
        }
    };

    const handleDeleteJob = async (job: DispatchJobItem) => {
        if (!confirm(`Einsatz "${job.title}" wirklich endgültig löschen?`)) return;
        try {
            const res = await fetch(`/api/dispatch/${job._id}`, { method: 'DELETE' });
            const data = await res.json();
            if (!res.ok || !data.success) {
                notify(data.error || 'Löschen nicht erlaubt.', true);
                return;
            }
            setJobs((prev) => prev.filter((item) => item._id !== job._id));
            notify('Einsatz gelöscht.');
        } catch {
            notify('Fehler beim Löschen.', true);
        }
    };

    // Group jobs by YYYY-MM-DD and detect vehicle double-bookings per day
    const jobsByDate = useMemo(() => {
        const map = new Map<string, DispatchJobItem[]>();
        for (const job of jobs) {
            const list = map.get(job.date) || [];
            list.push(job);
            map.set(job.date, list);
        }
        return map;
    }, [jobs]);

    const dayHasVehicleConflict = (dayJobs: DispatchJobItem[]): boolean => {
        const active = dayJobs.filter((j) => j.status !== 'storniert');
        const seen = new Set<string>();
        for (const j of active) {
            if (seen.has(j.vehicle)) return true;
            seen.add(j.vehicle);
        }
        return false;
    };

    // Build calendar cells (Monday-first German grid)
    const calendarCells = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startWeekday = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6

        const cells: Array<{ dateKey: string | null; dayNum?: number }> = [];
        for (let i = 0; i < startWeekday; i++) {
            cells.push({ dateKey: null });
        }
        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(year, month, day);
            cells.push({ dateKey: toDateKey(d), dayNum: day });
        }
        return cells;
    }, [currentMonth]);

    const selectedDayJobs = jobsByDate.get(selectedDate) || [];
    const monthLabel = currentMonth.toLocaleDateString('de-DE', {
        month: 'long',
        year: 'numeric',
    });

    const isSuperAdmin = userRole === 'superadmin';

    return (
        <div className="p-5 sm:p-8 max-w-7xl mx-auto space-y-6">
            {toast && (
                <div
                    className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-bold border animate-in fade-in slide-in-from-top-3 ${
                        toast.warn
                            ? 'bg-amber-950 text-amber-100 border-amber-400'
                            : 'bg-[#07261C] text-[#F5D77F] border-[#D4AF37]/60'
                    }`}
                >
                    {toast.text}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0F3D32]">
                        Alpharaum Disposition · Kalender
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#0A241C] mt-1 flex items-center gap-2.5">
                        <CalendarIcon className="text-[#D4AF37]" size={28} />
                        Einsatzplanung &amp; Kalender
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Termine, Fahrzeuge und Team im Überblick – inklusive automatischer Doppelbuchungs-Warnung.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => openNewForm(selectedDate)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B842] to-[#D4AF37] hover:brightness-105 text-[#07261C] font-black text-sm shadow-md transition cursor-pointer self-start md:self-auto"
                >
                    <Plus size={18} />
                    Neuer Einsatz
                </button>
            </div>

            {/* Unscheduled Accepted Offers Quick-Schedule Strip */}
            {unscheduledOffers.length > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-xs uppercase tracking-wider mb-3">
                        <Sparkles size={15} className="text-emerald-700" />
                        Online angenommene Angebote – noch nicht im Kalender ({unscheduledOffers.length})
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                        {unscheduledOffers.map((off) => (
                            <button
                                key={off._id}
                                type="button"
                                onClick={() => prefillFromOffer(off)}
                                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100/70 border border-emerald-300 text-xs font-bold text-[#07261C] shadow-xs transition cursor-pointer"
                            >
                                <CheckCircle2 size={14} className="text-emerald-600" />
                                <span>
                                    {off.offerNr} · {off.customerName}
                                    {off.moveDate ? ` (${off.moveDate.slice(0, 10)})` : ''}
                                </span>
                                <span className="text-emerald-700 font-black">+ Einplanen</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Split: Calendar Grid + Selected Day Panel */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Month Calendar (2 cols) */}
                <div className="xl:col-span-2 bg-white rounded-2xl border border-border shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setCurrentMonth(
                                        new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                                    )
                                }
                                className="p-2 rounded-lg hover:bg-muted transition cursor-pointer"
                                aria-label="Vorheriger Monat"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <h2 className="font-black text-base sm:text-lg text-[#0A241C] capitalize min-w-[155px] text-center">
                                {monthLabel}
                            </h2>
                            <button
                                type="button"
                                onClick={() =>
                                    setCurrentMonth(
                                        new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                                    )
                                }
                                className="p-2 rounded-lg hover:bg-muted transition cursor-pointer"
                                aria-label="Nächster Monat"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                const now = new Date();
                                setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                                setSelectedDate(todayKey);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-[#FAF8F5] hover:bg-muted border border-border text-[#07261C] cursor-pointer"
                        >
                            Heute
                        </button>
                    </div>

                    {/* Weekday Header */}
                    <div className="grid grid-cols-7 border-b border-border bg-[#FAF8F5] text-center text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground py-2">
                        {WEEKDAYS.map((day) => (
                            <div key={day}>{day}</div>
                        ))}
                    </div>

                    {/* Day Cells */}
                    <div className="grid grid-cols-7">
                        {calendarCells.map((cell, idx) => {
                            if (!cell.dateKey) {
                                return (
                                    <div
                                        key={`empty-${idx}`}
                                        className="min-h-[82px] sm:min-h-[104px] border-b border-r border-border/50 bg-[#FAF8F5]/40"
                                    />
                                );
                            }

                            const dayJobs = jobsByDate.get(cell.dateKey) || [];
                            const isSelected = cell.dateKey === selectedDate;
                            const isToday = cell.dateKey === todayKey;
                            const hasConflict = dayHasVehicleConflict(dayJobs);

                            return (
                                <button
                                    key={cell.dateKey}
                                    type="button"
                                    onClick={() => setSelectedDate(cell.dateKey!)}
                                    className={`min-h-[82px] sm:min-h-[104px] p-1.5 sm:p-2 border-b border-r border-border/60 text-left flex flex-col gap-1 transition cursor-pointer ${
                                        isSelected
                                            ? 'bg-[#0F3D32]/8 ring-2 ring-inset ring-[#D4AF37]'
                                            : 'hover:bg-[#FAF8F5]'
                                    }`}
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <span
                                            className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                                                isToday
                                                    ? 'bg-[#07261C] text-[#F5D77F]'
                                                    : 'text-[#0A241C]'
                                            }`}
                                        >
                                            {cell.dayNum}
                                        </span>
                                        {hasConflict && (
                                            <span title="Fahrzeug-Doppelbuchung an diesem Tag!">
                                                <AlertTriangle size={13} className="text-red-600" />
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-1 w-full overflow-hidden">
                                        {dayJobs.slice(0, 2).map((job) => (
                                            <div
                                                key={job._id}
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold truncate border ${
                                                    STATUS_META[job.status].pill
                                                }`}
                                            >
                                                {job.startTime} {job.title}
                                            </div>
                                        ))}
                                        {dayJobs.length > 2 && (
                                            <div className="text-[10px] font-extrabold text-[#0F3D32] pl-1">
                                                +{dayJobs.length - 2} weitere
                                            </div>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Selected Day Panel (1 col) */}
                <div className="bg-white rounded-2xl border border-border shadow-xs p-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-border pb-3">
                        <div>
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                                Tagesübersicht
                            </p>
                            <h3 className="font-black text-lg text-[#0A241C]">
                                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('de-DE', {
                                    weekday: 'long',
                                    day: '2-digit',
                                    month: 'long',
                                })}
                            </h3>
                        </div>
                        <button
                            type="button"
                            onClick={() => openNewForm(selectedDate)}
                            className="p-2 rounded-xl bg-[#07261C] hover:bg-[#0F3D32] text-[#F5D77F] transition cursor-pointer"
                            title="Einsatz für diesen Tag hinzufügen"
                        >
                            <Plus size={18} />
                        </button>
                    </div>

                    {loading ? (
                        <p className="text-sm text-muted-foreground py-8 text-center">Wird geladen …</p>
                    ) : selectedDayJobs.length === 0 ? (
                        <div className="py-10 text-center space-y-3">
                            <p className="text-sm font-bold text-[#0A241C]">
                                Keine Einsätze an diesem Tag.
                            </p>
                            <button
                                type="button"
                                onClick={() => openNewForm(selectedDate)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FAF8F5] hover:bg-muted border border-border text-xs font-extrabold text-[#07261C] cursor-pointer"
                            >
                                <Plus size={14} /> Termin eintragen
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {dayHasVehicleConflict(selectedDayJobs) && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-center gap-2">
                                    <AlertTriangle size={15} className="shrink-0" />
                                    Achtung: Mindestens ein Fahrzeug ist an diesem Tag doppelt verplant!
                                </div>
                            )}

                            {selectedDayJobs.map((job) => (
                                <div
                                    key={job._id}
                                    className="p-4 rounded-xl border border-border bg-[#FAF8F5]/70 space-y-2.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                                    STATUS_META[job.status].pill
                                                }`}
                                            >
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                        STATUS_META[job.status].dot
                                                    }`}
                                                />
                                                {STATUS_META[job.status].label}
                                            </span>
                                            <h4 className="font-extrabold text-sm text-[#0A241C] mt-1">
                                                {job.title}
                                            </h4>
                                        </div>
                                        {job.price > 0 && (
                                            <span className="font-black text-xs text-[#0F3D32] shrink-0">
                                                {formatEur(job.price)}
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-1 text-xs text-muted-foreground">
                                        <p className="flex items-center gap-1.5">
                                            <Clock size={13} className="text-[#D4AF37]" />
                                            <strong className="text-[#0A241C]">
                                                {job.startTime} – {job.endTime} Uhr
                                            </strong>
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            <Truck size={13} className="text-[#0F3D32]" />
                                            <span>{job.vehicle}</span>
                                        </p>
                                        {job.crew && job.crew.length > 0 && (
                                            <p className="flex items-center gap-1.5">
                                                <Users size={13} className="text-[#0F3D32]" />
                                                <span>{job.crew.join(', ')}</span>
                                            </p>
                                        )}
                                        {(job.fromAddress || job.toAddress) && (
                                            <p className="flex items-start gap-1.5">
                                                <MapPin size={13} className="text-[#D4AF37] shrink-0 mt-0.5" />
                                                <span>
                                                    {job.fromAddress || '—'} → {job.toAddress || '—'}
                                                </span>
                                            </p>
                                        )}
                                        {job.customerPhone && (
                                            <p className="flex items-center gap-1.5">
                                                <Phone size={13} className="text-[#0F3D32]" />
                                                <a
                                                    href={`tel:${job.customerPhone}`}
                                                    className="font-bold text-[#0F3D32] hover:underline"
                                                >
                                                    {job.customerPhone}
                                                </a>
                                            </p>
                                        )}
                                        {job.notes && (
                                            <p className="text-[11px] italic text-gray-600 pt-1">
                                                „{job.notes}“
                                            </p>
                                        )}
                                    </div>

                                    <div className="pt-2 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            {job.status !== 'erledigt' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuickStatus(job, 'erledigt')}
                                                    className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-extrabold cursor-pointer"
                                                >
                                                    ✓ Erledigt
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => openEditForm(job)}
                                                className="px-2.5 py-1 rounded-lg bg-white hover:bg-muted border border-border text-[11px] font-bold text-[#0A241C] cursor-pointer"
                                            >
                                                Bearbeiten
                                            </button>
                                        </div>

                                        {isSuperAdmin && (
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteJob(job)}
                                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                                title="Löschen (nur SuperAdmin)"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Add / Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-border shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                            <h3 className="font-black text-lg text-[#0A241C]">
                                {editingId ? 'Einsatz bearbeiten' : 'Neuen Einsatz planen'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="p-1.5 rounded-lg hover:bg-muted cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveJob} className="space-y-4">
                            <div>
                                <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                    Titel / Auftrag *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="z. B. Privatumzug – Fam. Weber"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Datum *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Start
                                    </label>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Ende
                                    </label>
                                    <input
                                        type="time"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Fahrzeug
                                    </label>
                                    <select
                                        value={vehicle}
                                        onChange={(e) => setVehicle(e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-border text-sm bg-white"
                                    >
                                        {VEHICLES.map((v) => (
                                            <option key={v} value={v}>
                                                {v}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as DispatchStatus)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-border text-sm bg-white"
                                    >
                                        {Object.entries(STATUS_META).map(([key, meta]) => (
                                            <option key={key} value={key}>
                                                {meta.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Team / Helfer (kommagetrennt)
                                    </label>
                                    <input
                                        type="text"
                                        value={crewInput}
                                        onChange={(e) => setCrewInput(e.target.value)}
                                        placeholder="Mustapha, Helfer 1"
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Vereinbarter Preis (€)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        placeholder="z. B. 890"
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Kundenname
                                    </label>
                                    <input
                                        type="text"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Telefon
                                    </label>
                                    <input
                                        type="text"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Beladeadresse (Von)
                                    </label>
                                    <input
                                        type="text"
                                        value={fromAddress}
                                        onChange={(e) => setFromAddress(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                        Entladeadresse (Nach)
                                    </label>
                                    <input
                                        type="text"
                                        value={toAddress}
                                        onChange={(e) => setToAddress(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-extrabold text-[#0A241C] mb-1">
                                    Notizen (Halteverbot, Etage, Besonderheiten)
                                </label>
                                <textarea
                                    rows={2}
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-border text-sm"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-muted hover:bg-muted/80 text-[#0A241C] cursor-pointer"
                                >
                                    Abbrechen
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-[#E5B842] to-[#D4AF37] hover:brightness-105 text-[#07261C] shadow-md cursor-pointer disabled:opacity-60"
                                >
                                    {saving ? 'Wird gespeichert …' : editingId ? 'Änderungen speichern' : 'Einsatz eintragen'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function AdminCalendarPage() {
    return (
        <Suspense
            fallback={
                <div className="p-8 text-center text-sm text-muted-foreground">
                    Kalender wird geladen …
                </div>
            }
        >
            <CalendarWorkspace />
        </Suspense>
    );
}
