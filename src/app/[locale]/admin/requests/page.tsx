'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Shield, ArrowLeft, Loader2, Calendar, FileText, ArrowRight, LogOut, Receipt, Trash2 } from 'lucide-react';
import { getAdminSession } from '@/app/actions/auth';
import Link from 'next/link';

interface RequestData {
    _id: string;
    customer: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
    };
    moveType: string;
    createdAt: string;
    status: string;
    items: Array<{ key: string; qty: number }>;
    inventoryText?: string;
    hasInvoice?: boolean;
}

export default function AdminRequestsPage() {
    const t = useTranslations('AdminManagement'); // Using same namespace for now
    const locale = useLocale();
    const router = useRouter();

    const [requests, setRequests] = useState<RequestData[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [requestToDelete, setRequestToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        loadRequests();
        // Check role securely using server action
        getAdminSession().then(session => {
            setIsSuperAdmin(session?.role === 'superadmin');
        });
    }, []);

    async function loadRequests() {
        setLoading(true);
        try {
            const res = await fetch('/api/requests');
            const data = await res.json();
            if (data.success) {
                // Fetch invoices to see which requests have invoices
                const invRes = await fetch('/api/invoices/all');
                const invData = await invRes.ok ? await invRes.json() : { invoices: [] };
                const invoiceMap = new Map<string, any>(invData.invoices?.map((i: any) => [i.requestId, i]) || []);

                const enrichedRequests = data.requests.map((req: RequestData) => {
                    const invoice = invoiceMap.get(req._id);
                    if (invoice && invoice.customerName) {
                        const parts = invoice.customerName.trim().split(' ');
                        const fName = parts[0];
                        const lName = parts.slice(1).join(' ') || '';
                        return {
                            ...req,
                            hasInvoice: true,
                            customer: {
                                ...req.customer,
                                firstName: fName,
                                lastName: lName,
                                email: invoice.customerEmail || req.customer.email,
                                phone: invoice.customerPhone || req.customer.phone
                            }
                        };
                    }
                    return {
                        ...req,
                        hasInvoice: !!invoice
                    };
                });
                
                setRequests(enrichedRequests);
            }
        } catch (error) {
            console.error('Failed to load requests', error);
        }
        setLoading(false);
    }

    async function confirmDelete() {
        if (!requestToDelete) return;
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/requests/${requestToDelete}`, {
                method: 'DELETE',
            });
            const data = await res.json();
            if (data.success) {
                setRequests(prev => prev.filter(req => req._id !== requestToDelete));
                setRequestToDelete(null);
            } else {
                alert('Fehler beim Löschen der Anfrage: ' + (data.error || 'Unbekannter Fehler'));
            }
        } catch (error) {
            console.error(error);
            alert('Ein unerwarteter Fehler ist aufgetreten.');
        }
        setIsDeleting(false);
    }

    return (
        <div className="min-h-screen bg-background p-4 md:p-8 font-sans text-foreground transition-colors duration-300">

            {/* Header */}
            <div className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground dark:text-gold flex items-center gap-3 transition-colors">
                    <FileText size={32} className="text-gold" />
                    {t('activeRequests')}
                </h1>
                <div className="flex flex-wrap gap-3 items-center">
                    <Link 
                        href={`/${locale}/admin/offer`} 
                        className="px-4 py-2.5 bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 text-[#08110D] font-black rounded-xl shadow-md hover:shadow-lg shadow-[#D7A33D]/20 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                    >
                        <FileText size={18} className="text-[#08110D]" />
                        <span>Angebot erstellen</span>
                    </Link>
                    <Link 
                        href={`/${locale}/invoice`} 
                        className="px-4 py-2.5 bg-card dark:bg-[#13221C] text-foreground hover:bg-muted border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                    >
                        <FileText size={18} className="text-gold" />
                        <span>Neue leere Rechnung</span>
                    </Link>
                    <Link 
                        href={`/${locale}/admin/invoices`} 
                        className="px-4 py-2.5 bg-card dark:bg-[#13221C] text-foreground hover:bg-muted border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                    >
                        <Receipt size={18} className="text-gold" />
                        <span>Rechnungen</span>
                    </Link>
                    {/* ONLY VISIBLE TO SUPER ADMIN */}
                    {isSuperAdmin && (
                        <Link 
                            href={`/${locale}/admin/users`} 
                            className="px-4 py-2.5 bg-card dark:bg-[#13221C] text-foreground hover:bg-muted border border-border hover:border-gold/40 font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                        >
                            <Shield size={18} className="text-gold" />
                            <span>{t('admins')}</span>
                        </Link>
                    )}
                    <button 
                        onClick={async () => {
                            const { logout } = await import('@/app/actions/auth');
                            await logout();
                            window.location.href = `/${locale}/login`;
                        }} 
                        className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500 text-red-600 dark:text-red-400 hover:text-white border border-red-500/30 hover:border-red-500 font-bold rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                    >
                        <LogOut size={18} />
                        <span>{t('logout') || 'Abmelden'}</span>
                    </button>
                    <Link 
                        href={`/${locale}`} 
                        className="px-4 py-2.5 bg-card dark:bg-[#13221C] text-foreground hover:bg-muted border border-border hover:border-gold/40 font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
                    >
                        <ArrowLeft size={18} className="text-gold rtl:rotate-180" />
                        <span>{t('back')}</span>
                    </Link>
                </div>
            </div>

            <div className="max-w-6xl mx-auto">
                <div className="bg-card rounded-xl p-6 shadow-xl border border-border transition-colors duration-300">
                    <h2 className="text-xl font-bold text-foreground dark:text-gold mb-6 flex items-center gap-2">
                        <FileText size={24} className="text-gold" />
                        {t('requestsList')}
                    </h2>

                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin text-gold" size={32} />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {requests.map((req) => (
                                <div key={req._id} className="bg-background p-4 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4 border border-border hover:border-gold transition group">
                                    <div className="flex-grow">
                                        <div className="flex justify-between md:justify-start gap-4 items-center mb-2 md:mb-0">
                                            <p className="font-bold text-foreground text-lg transition-colors">
                                                {req.customer.firstName} {req.customer.lastName}
                                            </p>
                                            <span className="px-2 py-0.5 bg-navy-surface text-foreground dark:text-gold rounded text-xs uppercase font-bold border border-gold/40 transition-colors">
                                                {req.moveType}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground text-sm flex gap-4 transition-colors">
                                            <span>{req.customer.email}</span>
                                            <span className="ltr:ml-2 rtl:mr-2">{req.customer.phone}</span>
                                        </p>
                                        <div className="text-muted-foreground text-xs mt-2 flex items-center gap-4 transition-colors">
                                            <span className="flex items-center gap-1">
                                                <Calendar size={12} />
                                                {new Date(req.createdAt).toLocaleDateString()}
                                            </span>
                                            <span>
                                                {req.items.length} {t('itemsCount')}
                                                {req.items.some(i => i.key === 'cartons') && (
                                                    <span className="text-gold ltr:ml-1 rtl:mr-1">{t('includesCartons')}</span>
                                                )}
                                            </span>
                                        </div>
                                        {req.inventoryText && (
                                            <div className="mt-2.5 p-2 bg-card rounded border border-border text-xs text-foreground max-w-xl">
                                                <span className="font-bold text-gold block mb-0.5">🛋️ Möbelliste / Inventar:</span>
                                                <p className="whitespace-pre-line font-mono text-[11px] leading-relaxed line-clamp-3 hover:line-clamp-none transition-all">
                                                    {req.inventoryText}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                                        <Link
                                            href={`/${locale}/admin/offer?request_id=${req._id}`}
                                            className="flex-1 md:flex-none px-4 py-2 bg-card dark:bg-[#13221C] text-foreground hover:bg-muted border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex justify-center items-center gap-2"
                                        >
                                            <FileText size={16} className="text-gold" />
                                            <span>Angebot erstellen</span>
                                        </Link>
                                        {req.hasInvoice ? (
                                            <Link
                                                href={`/${locale}/invoice?request_id=${req._id}`}
                                                className="flex-1 md:flex-none px-4 py-2 bg-card dark:bg-[#13221C] text-foreground hover:bg-muted border border-gold/40 hover:border-gold font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex justify-center items-center gap-2"
                                            >
                                                <Receipt size={16} className="text-gold" />
                                                <span>{t('editInvoice') || 'Rechnung bearbeiten'}</span>
                                            </Link>
                                        ) : (
                                            <Link
                                                href={`/${locale}/invoice?request_id=${req._id}`}
                                                className="flex-1 md:flex-none px-4 py-2 bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 text-[#08110D] font-black rounded-xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex justify-center items-center gap-2"
                                            >
                                                <span>{t('createInvoice')}</span>
                                                <ArrowRight size={16} className="rtl:rotate-180" />
                                            </Link>
                                        )}
                                        {isSuperAdmin && (
                                            <button
                                                onClick={() => setRequestToDelete(req._id)}
                                                className="flex-1 md:flex-none px-3.5 py-2 bg-red-500/10 hover:bg-red-500 text-red-600 dark:text-red-400 hover:text-white border border-red-500/30 hover:border-red-500 font-bold rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex justify-center items-center gap-1.5"
                                                title="Anfrage löschen"
                                            >
                                                <Trash2 size={16} />
                                                <span>Löschen</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {requests.length === 0 && (
                                <div className="text-center py-8 space-y-4">
                                    <p className="text-gray-400">{t('noRequests')}</p>

                                    <div className="max-w-md mx-auto bg-card p-8 rounded-xl border border-dashed border-border shadow-sm transition">
                                        <div className="flex justify-center mb-4 text-gray-300 dark:text-gray-600">
                                            <FileText size={48} />
                                        </div>
                                        <h3 className="text-xl text-gray-800 dark:text-white font-bold mb-3">Keine Anfragen gefunden</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                            Neue Kundenanfragen erscheinen hier automatisch, sobald ein Kunde das Anfrageformular absendet.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Professional Delete Confirmation Modal (SuperAdmin only) */}
            {requestToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-300">
                    <div className="bg-card rounded-2xl p-6 md:p-8 max-w-sm md:max-w-md w-full shadow-2xl border border-border animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-500 rounded-full flex items-center justify-center mb-2 shadow-inner">
                                <Trash2 size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Anfrage löschen?
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm px-2">
                                Sind Sie sicher, dass Sie diese Anfrage endgültig löschen möchten? <br />
                                <strong className="text-red-600 dark:text-red-400">Hinweis:</strong> Alle zugehörigen Angebote und Rechnungen werden ebenfalls vollständig aus der Datenbank gelöscht.
                            </p>
                            <div className="flex gap-3 w-full mt-8">
                                <button
                                    onClick={() => setRequestToDelete(null)}
                                    disabled={isDeleting}
                                    className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold rounded-xl transition-colors disabled:opacity-50 border border-gray-200 dark:border-gray-700 shadow-sm"
                                >
                                    Abbrechen
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={isDeleting}
                                    className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors flex justify-center items-center gap-2 disabled:opacity-50 shadow-md hover:shadow-lg"
                                >
                                    {isDeleting ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                                    {isDeleting ? 'Wird gelöscht...' : 'Ja, löschen'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
