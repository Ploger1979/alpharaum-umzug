'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Inbox,
    FileSpreadsheet,
    FileText,
    PlusCircle,
    ShieldCheck,
    ExternalLink,
    LogOut,
    Menu,
    X,
    Crown,
    UserCheck,
    BellRing,
    CalendarDays,
} from 'lucide-react';
import { logout } from '@/app/actions/auth';
import { BRAND } from '@/lib/brand';

export interface AdminShellSession {
    name: string;
    email: string;
    role: string;
}

/**
 * Dedicated Alpharaum Admin 2.0 Sidebar Shell.
 * - Keeps the Admin workspace 100% separate from the public website header & chatbot.
 * - Strictly hides SuperAdmin-only modules (e.g. Administratoren) from limited `admin` users.
 */
export default function AdminShell({
    locale,
    session,
    children,
}: {
    locale: string;
    session: AdminShellSession;
    children: React.ReactNode;
}) {
    const pathname = usePathname() || '';
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);

    const isSuperAdmin = session.role === 'superadmin';

    const navItems = [
        {
            label: 'Übersicht',
            href: `/${locale}/admin`,
            icon: LayoutDashboard,
            exact: true,
        },
        {
            label: 'Anfragen',
            href: `/${locale}/admin/requests`,
            icon: Inbox,
            exact: false,
        },
        {
            label: 'Angebote & Nachfassen',
            href: `/${locale}/admin/offers`,
            icon: BellRing,
            exact: false,
        },
        {
            label: 'Angebot erstellen',
            href: `/${locale}/admin/offer`,
            icon: FileSpreadsheet,
            exact: false,
        },
        {
            label: 'Einsatzplanung',
            href: `/${locale}/admin/calendar`,
            icon: CalendarDays,
            exact: false,
        },
        {
            label: 'Rechnungen',
            href: `/${locale}/admin/invoices`,
            icon: FileText,
            exact: false,
        },
        {
            label: 'Neue Rechnung',
            href: `/${locale}/invoice`,
            icon: PlusCircle,
            exact: false,
        },
        ...(isSuperAdmin
            ? [
                  {
                      label: 'Administratoren',
                      href: `/${locale}/admin/users`,
                      icon: ShieldCheck,
                      exact: false,
                  },
              ]
            : []),
    ];

    const isActive = (href: string, exact: boolean) => {
        const cleanPath = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/';
        const cleanHref = href.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/';
        if (exact) return cleanPath === cleanHref;
        return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
    };

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            window.location.href = `/${locale}/login`;
        }
    };

    const SidebarContent = (
        <div className="flex flex-col h-full bg-[#07261C] text-white">
            {/* Brand Header */}
            <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
                <Link href={`/${locale}/admin`} className="flex items-center gap-3">
                    <Image
                        src={BRAND.logos.compactDark}
                        alt={BRAND.name}
                        width={140}
                        height={42}
                        className="h-9 w-auto object-contain"
                    />
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                    aria-label="Menü schließen"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Role & User Pill */}
            <div className="px-4 py-4 border-b border-white/10">
                <div className="bg-white/6 border border-white/10 rounded-2xl p-3">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-extrabold text-white truncate">
                            {session.name || session.email}
                        </span>
                        <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                                isSuperAdmin
                                    ? 'bg-gradient-to-r from-[#F5D77F] to-[#D4AF37] text-[#07261C]'
                                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                            }`}
                        >
                            {isSuperAdmin ? <Crown size={10} /> : <UserCheck size={10} />}
                            {isSuperAdmin ? 'SUPERADMIN' : 'ADMIN'}
                        </span>
                    </div>
                    <p className="text-[11px] text-[#A1B8AD] truncate">{session.email}</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
                <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8FA79B]">
                    Alpharaum Verwaltung
                </p>
                {navItems.map((item) => {
                    const active = isActive(item.href, item.exact);
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                                active
                                    ? 'bg-gradient-to-r from-[#E5B842] to-[#D4AF37] text-[#07261C] shadow-md'
                                    : 'text-[#C7D7CF] hover:bg-white/8 hover:text-white'
                            }`}
                        >
                            <Icon size={18} className={active ? 'text-[#07261C]' : 'text-[#E5B842]'} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer Actions */}
            <div className="p-3 border-t border-white/10 space-y-1.5">
                <Link
                    href={`/${locale}`}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#C7D7CF] hover:bg-white/8 hover:text-white transition-colors"
                >
                    <ExternalLink size={16} className="text-[#34D399]" />
                    <span>Zur Website</span>
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
                >
                    <LogOut size={16} />
                    <span>Abmelden</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#0A241C] flex">
            {/* Desktop Fixed Sidebar */}
            <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen shadow-2xl z-30 print:hidden">
                {SidebarContent}
            </aside>

            {/* Mobile Drawer Sidebar */}
            {mobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex print:hidden">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative w-64 max-w-[82vw] h-full shadow-2xl z-10">
                        {SidebarContent}
                    </aside>
                </div>
            )}

            {/* Main Workspace */}
            <div className="flex-1 min-w-0 flex flex-col">
                {/* Mobile Top Bar */}
                <header className="lg:hidden sticky top-0 z-20 bg-[#07261C] text-white px-4 py-3 flex items-center justify-between shadow-md print:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="p-2 rounded-lg hover:bg-white/10"
                        aria-label="Menü öffnen"
                    >
                        <Menu size={22} />
                    </button>
                    <span className="font-black text-sm tracking-wide text-[#F5D77F]">
                        ALPHARAUM ADMIN
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white/10 text-white">
                        {isSuperAdmin ? 'SUPER' : 'ADMIN'}
                    </span>
                </header>

                <main className="flex-1 min-w-0">{children}</main>
            </div>
        </div>
    );
}
