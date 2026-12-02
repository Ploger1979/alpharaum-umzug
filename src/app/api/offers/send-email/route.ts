import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import nodemailer from 'nodemailer';
import dbConnect from '@/lib/mongodb';
import Offer from '@/models/Offer';
import { getRuntimeSiteUrl, shouldMockExternalServices, PREVIEW_DEMO_MESSAGES } from '@/lib/preview-mode';

export async function POST(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        const body = await req.json();
        const { offerId, email } = body;

        if (!offerId || !email) {
            return NextResponse.json({ success: false, error: 'Fehlende Daten.' }, { status: 400 });
        }

        await dbConnect();
        const offer = await Offer.findById(offerId);

        if (!offer) {
            return NextResponse.json({ success: false, error: 'Angebot nicht gefunden.' }, { status: 404 });
        }

        if (shouldMockExternalServices()) {
            console.log(`[PREVIEW/MOCK Offer Email] Simulated send for offer ${offer.offerNr} to ${email}`);
            return NextResponse.json({
                success: true,
                preview: true,
                message: PREVIEW_DEMO_MESSAGES.offerEmailSimulated,
            });
        }

        // Hostinger SMTP Transporter using info@alpharaum-umzug.de (or SMTP_USER)
        const transporter = nodemailer.createTransport({
            host: 'smtp.hostinger.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            }
        });

        const LIVE_DOMAIN = getRuntimeSiteUrl();

        const publicLink = `${LIVE_DOMAIN}/de/angebot/${offer._id}`;
        const logoUrl = `${LIVE_DOMAIN}/brand/alpharaum-logo-light.png`;

        const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; background-color: #F6F8FB; padding: 20px; color: #0B2742; }
                .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; border-top: 5px solid #D7A33D; box-shadow: 0 4px 12px rgba(11,39,66,0.08); }
                .logo { text-align: center; margin-bottom: 30px; }
                .logo img { height: 88px; }
                h1 { color: #0B2742; font-size: 22px; margin-bottom: 15px; }
                p { line-height: 1.6; font-size: 15px; color: #1e293b; }
                .button-container { text-align: center; margin: 35px 0; }
                .btn { background-color: #D7A33D; color: #0B2742 !important; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block; }
                .footer { margin-top: 40px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px; }
                .details-box { background-color: #F6F8FB; border: 1px solid #e2e8f0; border-left: 4px solid #D7A33D; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="logo">
                    <img src="${logoUrl}" alt="Alpharaum Logo">
                </div>
                
                <h1>Ihr Umzugsangebot ist da!</h1>
                
                <p>Guten Tag ${offer.customerName},</p>
                
                <p>vielen Dank für Ihr Vertrauen in Alpharaum. Basierend auf unseren Besprechungen haben wir Ihr persönliches Festpreis-Angebot (Nr. <strong>${offer.offerNr}</strong>) für Sie erstellt.</p>
                
                <div class="details-box">
                    <strong>Angebotsdetails:</strong><br>
                    Datum: ${new Date(offer.offerDate).toLocaleDateString('de-DE')}<br>
                    Gültig bis: ${new Date(offer.validUntil).toLocaleDateString('de-DE')}
                </div>

                <div class="button-container">
                    <a href="${publicLink}" class="btn">Angebot jetzt ansehen</a>
                </div>
                
                <p>Sie können Ihr Angebot über den oben stehenden Link sicher online ansehen und bei Bedarf als PDF herunterladen.</p>
                
                <p>Für Rückfragen stehen wir Ihnen jederzeit gerne zur Verfügung. Antworten Sie einfach auf diese E-Mail oder rufen Sie uns an.</p>
                
                <p>Mit freundlichen Grüßen,<br>
                <strong>Ihr Team von Alpharaum</strong></p>

                <div class="footer">
                    Alpharaum | Mustapha Benlaaouni<br>
                    Zehnthofstraße 55, 55252 Mainz-Kastel<br>
                    Tel: +49 178 2722300 | E-Mail: kontakt@alpharaum-umzug.de
                </div>
            </div>
        </body>
        </html>
        `;

        await transporter.sendMail({
            from: `"Alpharaum" <${process.env.SMTP_USER || 'kontakt@alpharaum-umzug.de'}>`,
            to: email,
            subject: `Ihr Umzugsangebot von Alpharaum (Nr. ${offer.offerNr})`,
            html: htmlContent,
            replyTo: process.env.SMTP_USER || 'kontakt@alpharaum-umzug.de'
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Email sending error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler beim Senden der E-Mail.' }, { status: 500 });
    }
}
