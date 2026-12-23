import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import dbConnect from '@/lib/mongodb';
import Offer from '@/models/Offer';
import { getNextOfferNumber } from '@/lib/offer-number';

function generateAcceptToken(): string {
    return crypto.randomBytes(24).toString('hex');
}

export async function GET() {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        await dbConnect();
        const offers = await Offer.find({}).sort({ createdAt: -1 }).lean();

        // Backfill missing acceptToken on older offers so all offers have a secure acceptance link
        const updates: Promise<unknown>[] = [];
        const hydrated = offers.map((off: Record<string, any>) => {
            if (!off.acceptToken) {
                const token = generateAcceptToken();
                off.acceptToken = token;
                updates.push(Offer.updateOne({ _id: off._id }, { $set: { acceptToken: token } }));
            }
            return off;
        });

        if (updates.length > 0) {
            await Promise.all(updates);
        }

        return NextResponse.json({ success: true, offers: hydrated });
    } catch (error) {
        console.error('Offer API GET Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        await dbConnect();
        const raw = await req.json();

        // Clean, human-readable German validation (never expose internal field keys)
        const missingFields: string[] = [];
        if (!raw.customerName || !String(raw.customerName).trim()) {
            missingFields.push('Name des Kunden');
        }
        if (!raw.validUntil) {
            missingFields.push('Gültigkeitsdatum');
        }
        const fixedPrice = Number(raw.pricing?.fixedPrice ?? 0);
        if (!Number.isFinite(fixedPrice) || fixedPrice <= 0) {
            missingFields.push('Festpreis (über 0 €)');
        }
        if (!raw.viewingType) {
            missingFields.push('Besichtigungsart');
        }

        if (missingFields.length > 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Bitte füllen Sie die Pflichtfelder aus: ${missingFields.join(', ')}.`,
                },
                { status: 400 }
            );
        }

        if (!raw.requestId) {
            raw.requestId = 'manual';
        }

        // Strip immutable acceptance/audit fields so they cannot be tampered with via admin save
        const {
            acceptToken: _t,
            acceptedAt: _aa,
            acceptedByName: _abn,
            signatureDataUrl: _sig,
            acceptedIp: _ip,
            acceptedUserAgent: _ua,
            status: _st,
            lastFollowUpAt: _lfu,
            followUpCount: _fuc,
            ...data
        } = raw;

        // Find if offer already exists for this request (only reuse when requestId !== 'manual')
        let offer =
            data.requestId && data.requestId !== 'manual'
                ? await Offer.findOne({ requestId: data.requestId })
                : null;

        if (offer) {
            const updatePayload: Record<string, any> = { ...data };
            if (!offer.acceptToken) {
                updatePayload.acceptToken = generateAcceptToken();
            }
            offer = await Offer.findOneAndUpdate(
                { _id: offer._id },
                { $set: updatePayload },
                { new: true }
            );
        } else {
            const currentYear = new Date().getFullYear();
            const prefix = `AR-ANG-${currentYear}-`;

            const yearOffers = await Offer.find(
                { offerNr: { $regex: `^${prefix}` } },
                'offerNr'
            ).lean();

            const existingNumbers = yearOffers.map((off: any) => off.offerNr);
            data.offerNr = getNextOfferNumber(existingNumbers, currentYear);
            data.acceptToken = generateAcceptToken();
            data.status = 'sent';

            offer = await Offer.create(data);
        }

        return NextResponse.json({
            success: true,
            offer,
            newOfferNr: offer?.offerNr || data.offerNr,
            acceptToken: offer?.acceptToken,
        });
    } catch (error) {
        console.error('Offer API POST Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}
