import { redirect } from 'next/navigation';
import { getAdminSession } from '@/app/actions/auth';
import AdminShell from '@/components/AdminShell';

export default async function AdminLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const session = await getAdminSession();

    if (!session) {
        redirect(`/${locale}/login`);
    }

    return (
        <AdminShell locale={locale} session={session}>
            {children}
        </AdminShell>
    );
}
