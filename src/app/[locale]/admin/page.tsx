import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import RequestModel from '@/models/Request';
import Offer from '@/models/Offer';
import Invoice from '@/models/Invoice';
import DispatchJob from '@/models/DispatchJob';
import { getAdminSession } from '@/app/actions/auth';
import {
    Inbox,
    FileText,
    Euro,
    AlertTriangle,
    ArrowRight,
    PlusCircle,
    CheckCircle2,
    Clock,
    ShieldCheck,
    BellRing,
    CalendarDays,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function formatEur(val: number): string {
    return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR',
    }).format(val || 0);
}

export default async function AdminOverviewPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const session = await getAdminSession();
    const isSuperAdmin = session?.role === 'superadmin';

    let totalRequests = 0;
    let totalOffers = 0;
    let acceptedOffersCount = 0;
    let followUpDueCount = 0;
    let upcomingJobsCount = 0;
    let paidSum = 0;
    let openSum = 0;
    let overdueCount = 0;
    let recentRequests: Array<{
        _id: string;
        name: string;
        phone: string;
        from: string;
        to: string;
        createdAt: string;
    }> = [];
    let recentInvoices: Array<{
        _id: string;
        requestId: string;
        invoiceNr: string;
        customerName: string;
        total: number;
        status: 'paid' | 'overdue' | 'open';
        lexwareSynced: boolean;
        invoiceDate: string;
    }> = [];

    try {
        await dbConnect();
        const todayKey = new Date().toISOString().slice(0, 10);
        const [requests, allOffers, invoices, upcomingJobs] = await Promise.all([
            RequestModel.find({}).sort({ createdAt: -1 }).lean(),
            Offer.find({}).select('status createdAt offerDate lastFollowUpAt').lean(),
            Invoice.find({}).sort({ createdAt: -1 }).lean(),
            DispatchJob.countDocuments({
                date: { $gte: todayKey },
                status: { $nin: ['erledigt', 'storniert'] },
            }),
        ]);

        totalRequests = requests.length;
        totalOffers = allOffers.length;
        upcomingJobsCount = upcomingJobs;

        const nowMs = Date.now();
        for (const off of allOffers as Array<Record<string, any>>) {
            if (off.status === 'accepted') {
                acceptedOffersCount++;
            } else if (off.status !== 'declined') {
                const refDate = off.lastFollowUpAt || off.createdAt || off.offerDate;
                if (refDate && (nowMs - new Date(refDate).getTime()) / (1000 * 60 * 60) >= 48) {
                    followUpDueCount++;
                }
            }
        }

        const now = new Date();
        for (const inv of invoices as Array<Record<string, any>>) {
            const total = Number(inv.total) || 0;
            const invDate = inv.invoiceDate ? new Date(inv.invoiceDate) : new Date();
            const due = new Date(invDate);
            due.setDate(due.getDate() + 7);
            const isPaid = inv.paymentStatus === 'paid';
            const isOverdue = !isPaid && now > due;

            if (isPaid) paidSum += total;
            else openSum += total;
            if (isOverdue) overdueCount++;
        }

        recentRequests = (requests as Array<Record<string, any>>).slice(0, 6).map((r) => ({
            _id: String(r._id),
            name: `${r.customer?.firstName || ''} ${r.customer?.lastName || ''}`.trim() || 'Unbekannt',
            phone: r.customer?.phone || '—',
            from: r.addresses?.from || '—',
            to: r.addresses?.to || '—',
            createdAt: r.createdAt ? new Date(r.createdAt).toLocaleDateString('de-DE') : '—',
        }));

        recentInvoices = (invoices as Array<Record<string, any>>).slice(0, 6).map((inv) => {
            const invDate = inv.invoiceDate ? new Date(inv.invoiceDate) : new Date();
            const due = new Date(invDate);
            due.setDate(due.getDate() + 7);
            const status: 'paid' | 'overdue' | 'open' =
                inv.paymentStatus === 'paid' ? 'paid' : now > due ? 'overdue' : 'open';

            return {
                _id: String(inv._id),
                requestId: String(inv.requestId || ''),
                invoiceNr: String(inv.invoiceNr || '—'),
                customerName: String(inv.customerName || 'Unbekannt'),
                total: Number(inv.total) || 0,
                status,
                lexwareSynced: Boolean(inv.lexwareInvoiceId),
                invoiceDate: invDate.toLocaleDateString('de-DE'),
            };
        });
    } catch (err) {
        console.error('[Admin Overview Error]:', err);
    }

    return (
        <div className="p-5 sm:p-8 max-w-7xl mx-auto space-y-8">
            {/* Top Welcome & Quick Actions */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0F3D32]">
                        Alpharaum Umzug · Verwaltung
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#0A241C] mt-1">
                        Willkommen zurück{session?.name ? `, ${session.name}` : ''}
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        {isSuperAdmin
                            ? 'SuperAdmin-Vollzugriff · Unabhängige Alpharaum-Datenbank (Frankfurt)'
                            : 'Admin-Zugang (Ansehen, Erstellen & Bearbeiten)'}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <Link
                        href={`/${locale}/invoice`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B842] to-[#D4AF37] hover:brightness-105 text-[#07261C] font-black text-sm shadow-md transition"
                    >
                        <PlusCircle size={17} />
                        <span>Neue Rechnung</span>
                    </Link>
                    <Link
                        href={`/${locale}/admin/requests`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#07261C] hover:bg-[#0F3D32] text-white font-bold text-sm shadow-sm transition"
                    >
                        <Inbox size={16} className="text-[#F5D77F]" />
                        <span>Alle Anfragen</span>
                    </Link>
                    <Link
                        href={`/${locale}/admin/calendar`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-muted text-[#0A241C] border border-border font-bold text-sm shadow-xs transition"
                    >
                        <CalendarDays size={16} className="text-[#0F3D32]" />
                        <span>Kalender ({upcomingJobsCount})</span>
                    </Link>
                    {isSuperAdmin && (
                        <Link
                            href={`/${locale}/admin/users`}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-muted text-[#0A241C] border border-border font-bold text-sm shadow-xs transition"
                        >
                            <ShieldCheck size={16} className="text-[#0F3D32]" />
                            <span>Admins</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* 4 Live KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl p-5 border border-border shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                            Anfragen gesamt
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-[#0F3D32]/10 text-[#0F3D32] flex items-center justify-center">
                            <Inbox size={18} />
                        </div>
                    </div>
                    <p className="text-3xl font-black text-[#0A241C]">{totalRequests}</p>
                    <p className="text-xs text-muted-foreground mt-1">Eingegangene Kundenanfragen</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-border shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                            Angebote (AR-ANG)
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 text-[#9A7214] flex items-center justify-center">
                            <FileText size={18} />
                        </div>
                    </div>
                    <p className="text-3xl font-black text-[#0A241C]">{totalOffers}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        {acceptedOffersCount > 0
                            ? `${acceptedOffersCount} online angenommen`
                            : 'Intern verwaltet bis Zusage'}
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-border shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                            Umsatz (Bezahlt)
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <Euro size={18} />
                        </div>
                    </div>
                    <p className="text-3xl font-black text-emerald-700">{formatEur(paidSum)}</p>
                    <p className="text-xs text-muted-foreground mt-1">Als bezahlt markierte Rechnungen</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-border shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                            Offen / Überfällig
                        </span>
                        <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                overdueCount > 0
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-800'
                            }`}
                        >
                            <AlertTriangle size={18} />
                        </div>
                    </div>
                    <p className="text-3xl font-black text-[#0A241C]">{formatEur(openSum)}</p>
                    <p className="text-xs mt-1">
                        {overdueCount > 0 ? (
                            <span className="font-bold text-red-600">
                                {overdueCount} Rechnung(en) überfällig (&gt;7 Tage)
                            </span>
                        ) : (
                            <span className="text-muted-foreground">Keine überfälligen Rechnungen</span>
                        )}
                    </p>
                </div>
            </div>

            {/* Live Nachfassen Alert Banner (when open offers are >48h old) */}
            {followUpDueCount > 0 && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
                            <BellRing size={20} />
                        </div>
                        <div>
                            <h2 className="font-black text-amber-950 text-sm sm:text-base">
                                {followUpDueCount} Angebot{followUpDueCount === 1 ? '' : 'e'} warten seit über 48 Stunden auf Rückmeldung
                            </h2>
                            <p className="text-xs text-amber-900/80 mt-0.5">
                                Kurzes Nachfassen per WhatsApp verdoppelt die Zusage-Quote.
                            </p>
                        </div>
                    </div>
                    <Link
                        href={`/${locale}/admin/offers`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#07261C] hover:bg-[#0F3D32] text-[#F5D77F] font-extrabold text-xs shadow-sm transition shrink-0 self-start sm:self-auto"
                    >
                        Jetzt nachfassen <ArrowRight size={14} />
                    </Link>
                </div>
            )}

            {/* Two-Column Recent Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Recent Requests */}
                <section className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                        <h2 className="font-extrabold text-[#0A241C] text-base">Neueste Anfragen</h2>
                        <Link
                            href={`/${locale}/admin/requests`}
                            className="text-xs font-bold text-[#0F3D32] hover:text-[#B08318] inline-flex items-center gap-1"
                        >
                            Alle ansehen <ArrowRight size={13} />
                        </Link>
                    </div>
                    <div className="divide-y divide-border/70">
                        {recentRequests.length === 0 ? (
                            <p className="p-6 text-sm text-muted-foreground text-center">
                                Noch keine Anfragen in der neuen Alpharaum-Datenbank.
                            </p>
                        ) : (
                            recentRequests.map((req) => (
                                <div
                                    key={req._id}
                                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF8F5] transition-colors"
                                >
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-[#0A241C] truncate">{req.name}</p>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {req.from} → {req.to}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground mt-0.5">
                                            {req.phone} · {req.createdAt}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Link
                                            href={`/${locale}/admin/offer?request_id=${req._id}`}
                                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#D4AF37]/15 text-[#8E6A1C] hover:bg-[#D4AF37] hover:text-[#07261C] transition"
                                        >
                                            Angebot
                                        </Link>
                                        <Link
                                            href={`/${locale}/invoice?request_id=${req._id}`}
                                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#0F3D32]/10 text-[#0F3D32] hover:bg-[#0F3D32] hover:text-white transition"
                                        >
                                            Rechnung
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Recent Invoices */}
                <section className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                        <h2 className="font-extrabold text-[#0A241C] text-base">Letzte Rechnungen</h2>
                        <Link
                            href={`/${locale}/admin/invoices`}
                            className="text-xs font-bold text-[#0F3D32] hover:text-[#B08318] inline-flex items-center gap-1"
                        >
                            Alle ansehen <ArrowRight size={13} />
                        </Link>
                    </div>
                    <div className="divide-y divide-border/70">
                        {recentInvoices.length === 0 ? (
                            <p className="p-6 text-sm text-muted-foreground text-center">
                                Noch keine Rechnungen erstellt.
                            </p>
                        ) : (
                            recentInvoices.map((inv) => (
                                <Link
                                    key={inv._id}
                                    href={`/${locale}/invoice?request_id=${encodeURIComponent(inv.requestId)}`}
                                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF8F5] transition-colors"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-black text-xs text-[#0F3D32]">
                                                {inv.invoiceNr}
                                            </span>
                                            {inv.lexwareSynced && (
                                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                                                    Lexware ✓
                                                </span>
                                            )}
                                        </div>
                                        <p className="font-bold text-sm text-[#0A241C] truncate">
                                            {inv.customerName}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">{inv.invoiceDate}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="font-black text-sm text-[#0A241C]">
                                            {formatEur(inv.total)}
                                        </p>
                                        <span
                                            className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                                inv.status === 'paid'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : inv.status === 'overdue'
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-amber-100 text-amber-900'
                                            }`}
                                        >
                                            {inv.status === 'paid' ? (
                                                <>
                                                    <CheckCircle2 size={10} /> Bezahlt
                                                </>
                                            ) : inv.status === 'overdue' ? (
                                                <>
                                                    <AlertTriangle size={10} /> Überfällig
                                                </>
                                            ) : (
                                                <>
                                                    <Clock size={10} /> Offen
                                                </>
                                            )}
                                        </span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
