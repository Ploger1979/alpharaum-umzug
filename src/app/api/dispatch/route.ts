import { NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import dbConnect from '@/lib/mongodb';
import DispatchJob from '@/models/DispatchJob';
import Offer from '@/models/Offer';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

export async function GET(req: Request) {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const month = searchParams.get('month') || '';

        await dbConnect();

        const query: Record<string, any> = {};
        if (MONTH_RE.test(month)) {
            query.date = { $regex: `^${month}-` };
        }

        const [jobs, acceptedOffers] = await Promise.all([
            DispatchJob.find(query).sort({ date: 1, startTime: 1 }).lean(),
            Offer.find({ status: 'accepted' })
                .select('_id requestId offerNr customerName customerPhone fromAddress toAddress moveDate pricing')
                .sort({ acceptedAt: -1 })
                .limit(20)
                .lean(),
        ]);

        const scheduledOfferIds = new Set(
            jobs.map((j: Record<string, any>) => String(j.offerId || '')).filter(Boolean)
        );
        const unscheduledOffers = acceptedOffers.filter(
            (off: Record<string, any>) => !scheduledOfferIds.has(String(off._id))
        );

        return NextResponse.json({
            success: true,
            jobs,
            unscheduledOffers,
            role: session.role,
        });
    } catch (error) {
        console.error('Dispatch API GET Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        const body = await req.json();
        const title = typeof body.title === 'string' ? body.title.trim() : '';
        const date = typeof body.date === 'string' ? body.date.trim() : '';

        if (!title || !DATE_RE.test(date)) {
            return NextResponse.json(
                { success: false, error: 'Bitte Titel und gültiges Datum (JJJJ-MM-TT) angeben.' },
                { status: 400 }
            );
        }

        const vehicle = typeof body.vehicle === 'string' && body.vehicle.trim()
            ? body.vehicle.trim()
            : 'Sprinter 3,5t';
        const crew = Array.isArray(body.crew)
            ? body.crew.map((c: unknown) => String(c).trim()).filter(Boolean)
            : [];

        await dbConnect();

        // Check for same-day vehicle double-booking conflict (ignore cancelled jobs)
        const existingSameVehicle = await DispatchJob.find({
            date,
            vehicle,
            status: { $ne: 'storniert' },
        })
            .select('title startTime endTime')
            .lean();

        const job = await DispatchJob.create({
            title,
            date,
            startTime: typeof body.startTime === 'string' && body.startTime ? body.startTime : '08:00',
            endTime: typeof body.endTime === 'string' && body.endTime ? body.endTime : '14:00',
            customerName: typeof body.customerName === 'string' ? body.customerName.trim() : '',
            customerPhone: typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '',
            fromAddress: typeof body.fromAddress === 'string' ? body.fromAddress.trim() : '',
            toAddress: typeof body.toAddress === 'string' ? body.toAddress.trim() : '',
            vehicle,
            crew,
            status: ['geplant', 'bestaetigt', 'unterwegs', 'erledigt', 'storniert'].includes(body.status)
                ? body.status
                : 'bestaetigt',
            price: Number(body.price) || 0,
            notes: typeof body.notes === 'string' ? body.notes.trim() : '',
            requestId: typeof body.requestId === 'string' ? body.requestId.trim() : '',
            offerId: typeof body.offerId === 'string' ? body.offerId.trim() : '',
            createdByEmail: session.email,
        });

        const conflictWarning =
            existingSameVehicle.length > 0
                ? `Hinweis: "${vehicle}" ist am ${date} bereits für "${(existingSameVehicle[0] as Record<string, any>).title}" eingeplant.`
                : null;

        return NextResponse.json({ success: true, job, conflictWarning });
    } catch (error) {
        console.error('Dispatch API POST Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}
