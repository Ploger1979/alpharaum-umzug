import crypto from 'crypto';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Offer from '@/models/Offer';
import RequestModel from '@/models/Request';
import DispatchJob from '@/models/DispatchJob';
import { BRAND } from '@/lib/brand';

const MAX_SIGNATURE_BYTES = 180_000; // ~180 KB base64 PNG limit

function safeTokenMatch(expected: string, provided: string): boolean {
    if (!expected || !provided) return false;
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(provided, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Ungültige Angebots-ID.' }, { status: 400 });
        }

        const body = await req.json();
        const token = typeof body.token === 'string' ? body.token.trim() : '';
        const acceptedByName = typeof body.acceptedByName === 'string' ? body.acceptedByName.trim() : '';
        const acceptedTerms = body.acceptedTerms === true;
        const signatureDataUrl = typeof body.signatureDataUrl === 'string' ? body.signatureDataUrl.trim() : '';

        if (!acceptedByName || acceptedByName.length < 2) {
            return NextResponse.json(
                { success: false, error: 'Bitte geben Sie Ihren vollständigen Namen ein.' },
                { status: 400 }
            );
        }

        if (!acceptedTerms) {
            return NextResponse.json(
                { success: false, error: 'Bitte bestätigen Sie die verbindliche Annahme des Angebots.' },
                { status: 400 }
            );
        }

        if (
            !signatureDataUrl.startsWith('data:image/png;base64,') ||
            signatureDataUrl.length < 200 ||
            signatureDataUrl.length > MAX_SIGNATURE_BYTES
        ) {
            return NextResponse.json(
                { success: false, error: 'Bitte unterschreiben Sie im Unterschriftsfeld.' },
                { status: 400 }
            );
        }

        await dbConnect();
        const offer = await Offer.findById(id);
        if (!offer) {
            return NextResponse.json({ success: false, error: 'Angebot nicht gefunden.' }, { status: 404 });
        }

        if (!offer.acceptToken || !safeTokenMatch(offer.acceptToken, token)) {
            return NextResponse.json(
                { success: false, error: 'Ungültiger oder abgelaufener Signatur-Link. Bitte fordern Sie einen neuen Link an.' },
                { status: 403 }
            );
        }

        if (offer.status === 'accepted') {
            return NextResponse.json(
                { success: false, error: 'Dieses Angebot wurde bereits verbindlich angenommen.' },
                { status: 409 }
            );
        }

        const forwardedFor = req.headers.get('x-forwarded-for') || '';
        const clientIp = forwardedFor.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
        const userAgent = (req.headers.get('user-agent') || '').slice(0, 300);
        const now = new Date();

        offer.status = 'accepted';
        offer.acceptedAt = now;
        offer.acceptedByName = acceptedByName;
        offer.signatureDataUrl = signatureDataUrl;
        offer.acceptedIp = clientIp;
        offer.acceptedUserAgent = userAgent;
        await offer.save();

        // Sync linked Request status to 'scheduled' (Bestätigt)
        if (offer.requestId && mongoose.Types.ObjectId.isValid(offer.requestId)) {
            await RequestModel.updateOne(
                { _id: offer.requestId },
                { $set: { status: 'scheduled' } }
            ).catch(() => {});
        }

        // Auto-schedule into Dispatch Calendar if offer has a valid YYYY-MM-DD moveDate
        const moveDateKey =
            typeof offer.moveDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(offer.moveDate)
                ? offer.moveDate.slice(0, 10)
                : '';
        if (moveDateKey) {
            const alreadyScheduled = await DispatchJob.exists({ offerId: String(offer._id) });
            if (!alreadyScheduled) {
                await DispatchJob.create({
                    title: `Umzug – ${offer.customerName} (${offer.offerNr})`,
                    date: moveDateKey,
                    startTime: '08:00',
                    endTime: '15:00',
                    customerName: offer.customerName || acceptedByName,
                    customerPhone: offer.customerPhone || '',
                    fromAddress: offer.fromAddress || '',
                    toAddress: offer.toAddress || '',
                    vehicle: 'Sprinter 3,5t',
                    crew: ['Mustapha'],
                    status: 'bestaetigt',
                    price: Number(offer.pricing?.fixedPrice) || 0,
                    notes: `Automatisch nach Online-Unterschrift (${acceptedByName}) eingetragen.`,
                    requestId: offer.requestId || '',
                    offerId: String(offer._id),
                    createdByEmail: 'system@alpharaum-umzug.de',
                }).catch((err) => console.warn('[Auto-Dispatch Warning]:', err));
            }
        }

        // Send internal email notification if SMTP is configured & not in preview mode
        if (
            process.env.PREVIEW_MODE !== 'true' &&
            process.env.SMTP_HOST &&
            process.env.SMTP_USER &&
            process.env.SMTP_PASS
        ) {
            try {
                const transporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST,
                    port: Number(process.env.SMTP_PORT || 465),
                    secure: Number(process.env.SMTP_PORT || 465) === 465,
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS,
                    },
                });

                const priceFormatted = new Intl.NumberFormat('de-DE', {
                    style: 'currency',
                    currency: 'EUR',
                }).format(offer.pricing?.fixedPrice || 0);

                await transporter.sendMail({
                    from: `"${BRAND.name}" <${process.env.SMTP_USER}>`,
                    to: BRAND.email,
                    subject: `✅ Angebot ${offer.offerNr} online angenommen – ${acceptedByName}`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0A241C;">
                            <div style="background: #07261C; color: #F5D77F; padding: 20px; border-radius: 12px 12px 0 0;">
                                <h2 style="margin: 0;">Angebot online angenommen!</h2>
                                <p style="margin: 6px 0 0; color: #C7D7CF; font-size: 14px;">${BRAND.name} · Digitale Auftragsbestätigung</p>
                            </div>
                            <div style="background: #FAF8F5; padding: 20px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 12px 12px;">
                                <p><strong>Angebots-Nr.:</strong> ${offer.offerNr}</p>
                                <p><strong>Kunde / Unterzeichner:</strong> ${acceptedByName}</p>
                                <p><strong>Telefon:</strong> ${offer.customerPhone || '—'}</p>
                                <p><strong>Umzugsdatum:</strong> ${offer.moveDate || 'Noch abzustimmen'}</p>
                                <p><strong>Festpreis:</strong> ${priceFormatted}</p>
                                <p><strong>Zeitstempel:</strong> ${now.toLocaleString('de-DE')}</p>
                                <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 16px 0;" />
                                <p style="font-size: 13px; color: #4B5563;">
                                    Sie können das Angebot jetzt in der Alpharaum Verwaltung direkt im Kalender einplanen oder in eine Rechnung umwandeln.
                                </p>
                            </div>
                        </div>
                    `,
                });
            } catch (mailErr) {
                console.warn('[Offer Accept Notification Mail Warning]:', mailErr);
            }
        }

        return NextResponse.json({
            success: true,
            acceptedAt: now.toISOString(),
            acceptedByName,
            signatureDataUrl,
        });
    } catch (error) {
        console.error('Offer Accept API Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}
