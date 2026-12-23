import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import dbConnect from '@/lib/mongodb';
import Offer from '@/models/Offer';

export async function POST(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Ungültige Angebots-ID.' }, { status: 400 });
        }

        await dbConnect();
        const now = new Date();
        const updated = await Offer.findByIdAndUpdate(
            id,
            {
                $set: { lastFollowUpAt: now },
                $inc: { followUpCount: 1 },
            },
            { new: true }
        ).lean();

        if (!updated) {
            return NextResponse.json({ success: false, error: 'Angebot nicht gefunden.' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            lastFollowUpAt: now.toISOString(),
            followUpCount: (updated as Record<string, any>).followUpCount || 1,
        });
    } catch (error) {
        console.error('Offer Follow-Up API Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}
