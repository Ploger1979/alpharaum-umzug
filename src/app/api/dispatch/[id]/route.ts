import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import dbConnect from '@/lib/mongodb';
import DispatchJob from '@/models/DispatchJob';

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Ungültige Einsatz-ID.' }, { status: 400 });
        }

        const body = await req.json();
        const allowedUpdates: Record<string, any> = {};

        const stringFields = [
            'title',
            'date',
            'startTime',
            'endTime',
            'customerName',
            'customerPhone',
            'fromAddress',
            'toAddress',
            'vehicle',
            'notes',
        ] as const;

        for (const key of stringFields) {
            if (typeof body[key] === 'string') {
                allowedUpdates[key] = body[key].trim();
            }
        }
        if (Array.isArray(body.crew)) {
            allowedUpdates.crew = body.crew.map((c: unknown) => String(c).trim()).filter(Boolean);
        }
        if (
            typeof body.status === 'string' &&
            ['geplant', 'bestaetigt', 'unterwegs', 'erledigt', 'storniert'].includes(body.status)
        ) {
            allowedUpdates.status = body.status;
        }
        if (body.price !== undefined) {
            allowedUpdates.price = Number(body.price) || 0;
        }

        await dbConnect();
        const updated = await DispatchJob.findByIdAndUpdate(
            id,
            { $set: allowedUpdates },
            { new: true }
        ).lean();

        if (!updated) {
            return NextResponse.json({ success: false, error: 'Einsatz nicht gefunden.' }, { status: 404 });
        }

        return NextResponse.json({ success: true, job: updated });
    } catch (error) {
        console.error('Dispatch API PATCH Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Strict RBAC: Only SuperAdmin may permanently delete dispatch jobs
        const session = await getAdminSession();
        if (!session || session.role !== 'superadmin') {
            return NextResponse.json(
                { success: false, error: 'Nur der SuperAdmin darf Einsätze löschen.' },
                { status: 403 }
            );
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Ungültige Einsatz-ID.' }, { status: 400 });
        }

        await dbConnect();
        const deleted = await DispatchJob.findByIdAndDelete(id).lean();
        if (!deleted) {
            return NextResponse.json({ success: false, error: 'Einsatz nicht gefunden.' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Dispatch API DELETE Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}
