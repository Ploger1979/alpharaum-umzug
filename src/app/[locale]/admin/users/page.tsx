'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { getUsers, deleteUser, createAdminUser, getAdminSession } from '@/app/actions/auth';
import { Trash2, UserPlus, Shield, ArrowLeft, Loader2, Calendar, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

interface UserData {
    _id: string;
    name: string;
    email: string;
    createdAt: string;
    role: string;
}

export default function AdminUsersPage() {
    const t = useTranslations('AdminManagement');
    const locale = useLocale();
    const router = useRouter();

    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Form state
    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Load users on mount (and delay form render until client mount to avoid LastPass hydration mismatch)
    useEffect(() => {
        setMounted(true);
        getAdminSession().then(session => {
            if (session?.role !== 'superadmin') {
                router.push(`/${locale}/admin/requests`);
                return;
            }
            loadUsers();
        });
    }, []);

    async function loadUsers() {
        setLoading(true);
        const result = await getUsers();
        if (result.success && result.users) {
            setUsers(result.users);
        }
        setLoading(false);
    }

    async function handleDelete(id: string) {
        if (!confirm(t('confirmDelete'))) return;

        setActionLoading(true);
        const result = await deleteUser(id);
        if (result.success) {
            setSuccessMsg(t('successDelete'));
            loadUsers(); // Reload list
        } else {
            setError('serverError');
        }
        setActionLoading(false);
        setTimeout(() => setSuccessMsg(''), 3000);
    }

    async function handleAdd(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setActionLoading(true);

        const formData = new FormData();
        formData.append('name', newName);
        formData.append('email', newEmail);
        formData.append('password', newPassword);

        const result = await createAdminUser(formData);

        if (result.success) {
            setSuccessMsg(t('successAdd'));
            setNewName('');
            setNewEmail('');
            setNewPassword('');
            loadUsers(); // Reload list
        } else {
            setError(result.error ? String(result.error) : 'serverError');
        }
        setActionLoading(false);
        setTimeout(() => setSuccessMsg(''), 3000);
    }

    return (
        <div className="p-5 sm:p-8 font-sans text-foreground transition-all duration-300">

            {/* Clean Page Header (Navigation lives in the Sidebar) */}
            <div className="max-w-6xl mx-auto mb-7">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0F3D32]">
                    Alpharaum Verwaltung / Administratoren
                </p>
                <h1 className="text-2xl sm:text-3xl font-black text-foreground flex items-center gap-3 mt-1">
                    <Shield size={28} className="text-gold" />
                    {t('title')}
                </h1>
            </div>

            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">

                {/* List of Users */}
                <div className="bg-card rounded-xl p-6 shadow-xl border border-border order-2 md:order-1 transition-colors">
                    <h2 className="text-xl font-bold text-foreground dark:text-gold mb-6 flex items-center gap-2">
                        <Shield size={24} className="text-gold" />
                        {t('listTitle')}
                    </h2>

                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin text-gold" size={32} />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {users.map((user) => {
                                const isSuper = user.role === 'superadmin';
                                return (
                                <div key={user._id} className="bg-background p-4 rounded-xl flex justify-between items-center border border-border hover:border-gold transition group">
                                    <div>
                                        <p className="font-bold text-foreground text-base">{user.name}</p>
                                        <p className="text-muted-foreground text-sm">{user.email}</p>
                                        <p className="text-muted-foreground text-xs mt-1.5 flex items-center gap-1.5">
                                            <Calendar size={12} />
                                            {new Date(user.createdAt).toLocaleDateString('de-DE')}
                                            <span className={`ltr:ml-1 rtl:mr-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                isSuper
                                                    ? 'bg-gradient-to-r from-[#F5D77F] to-[#D4AF37] text-[#07261C]'
                                                    : 'bg-[#0F3D32]/10 text-[#0F3D32]'
                                            }`}>
                                                {isSuper ? 'SUPERADMIN' : 'ADMIN (Eingeschränkt)'}
                                            </span>
                                        </p>
                                    </div>
                                    {!isSuper && (
                                        <button
                                            onClick={() => handleDelete(user._id)}
                                            disabled={actionLoading}
                                            className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-100 rounded-lg transition"
                                            title={t('delete')}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                                );
                            })}
                            {users.length === 0 && (
                                <p className="text-center text-muted-foreground py-4">No users found.</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Add New User Form */}
                <div className="bg-card rounded-xl p-6 shadow-xl border border-border h-fit order-1 md:order-2 transition-colors">
                    <h2 className="text-xl font-bold text-foreground dark:text-gold mb-6 flex items-center gap-2">
                        <UserPlus size={24} className="text-gold" />
                        {t('addTitle')}
                    </h2>

                    {!mounted ? (
                        <div className="py-12 flex justify-center">
                            <Loader2 className="animate-spin text-gold" size={24} />
                        </div>
                    ) : (
                    <form onSubmit={handleAdd} className="space-y-5" autoComplete="off">
                        <div>
                            <label className="block text-muted-foreground mb-2 text-sm font-medium">{t('name')}</label>
                            <input
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                required
                                data-lpignore="true"
                                data-1p-ignore="true"
                                autoComplete="off"
                                className="w-full bg-background border border-border rounded-lg p-3 text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition"
                                placeholder="Name"
                            />
                        </div>
                        <div>
                            <label className="block text-muted-foreground mb-2 text-sm font-medium">{t('email')}</label>
                            <input
                                type="email"
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                                required
                                data-lpignore="true"
                                data-1p-ignore="true"
                                autoComplete="off"
                                className="w-full bg-background border border-border rounded-lg p-3 text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition"
                                placeholder="name@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-muted-foreground mb-2 text-sm font-medium">{t('password')}</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    data-lpignore="true"
                                    data-1p-ignore="true"
                                    autoComplete="new-password"
                                    className="w-full bg-background border border-border rounded-lg p-3 text-foreground focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition ltr:pr-10 rtl:pl-10"
                                    placeholder="••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-gray-400 hover:text-gray-600 dark:hover:text-white transition"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <p className="text-gray-500 text-xs mt-1 text-end">Min. 6 chars</p>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-500/50 text-red-600 dark:text-red-200 rounded text-sm text-center">
                                {/* Use t() to translate logic error keys if possible, or fallback relative to context */}
                                {['emailExists', 'passwordTooShort', 'serverError', 'passwordMismatch'].includes(error) ? t(error as any) : error}
                            </div>
                        )}

                        {successMsg && (
                            <div className="p-3 bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-500/50 text-green-600 dark:text-green-200 rounded text-sm text-center">
                                {successMsg}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={actionLoading}
                            className="w-full bg-gold hover:bg-gold-hover text-gold-foreground font-bold py-3 rounded-lg transition shadow-lg flex justify-center items-center gap-2 mt-4"
                        >
                            {actionLoading ? <Loader2 className="animate-spin" size={20} /> : t('addBtn')}
                        </button>
                    </form>
                    )}
                </div>
            </div>
        </div>
    );
}
