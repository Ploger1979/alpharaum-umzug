import { NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import dbConnect from '@/lib/mongodb';
import Invoice from '@/models/Invoice';
import { isPreviewModeServer, PREVIEW_DEMO_MESSAGES } from '@/lib/preview-mode';

interface SyncLineItem {
    description?: string;
    qty?: number;
    price?: number;
}

interface ParsedAddress {
    street: string;
    zip: string;
    city: string;
}

function parseGermanAddress(raw: string): ParsedAddress {
    const cleaned = (raw || '').replace(/\s+/g, ' ').trim();
    const zipMatch = cleaned.match(/\b(\d{5})\b/);
    if (!zipMatch) {
        return { street: cleaned || 'Unbekannte Straße', zip: '55252', city: 'Wiesbaden' };
    }
    const zip = zipMatch[1];
    const idx = cleaned.indexOf(zip);
    const street = cleaned.slice(0, idx).replace(/[,\s]+$/, '') || 'Unbekannte Straße';
    const city = cleaned.slice(idx + zip.length).replace(/^[,\s]+/, '').split(',')[0].trim() || 'Wiesbaden';
    return { street, zip, city };
}

function splitName(fullName: string): { firstName: string; lastName: string } {
    const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return { firstName: 'Kunde', lastName: 'Alpharaum' };
    if (parts.length === 1) return { firstName: '', lastName: parts[0] };
    return { firstName: parts.slice(0, -1).join(' '), lastName: parts[parts.length - 1] };
}

/**
 * Syncs a confirmed Alpharaum Rechnung (Invoice) as a Draft Invoice into Lexware Office
 * via the official Lexware Public REST API (https://api.lexware.io/v1).
 *
 * Offers (Angebote) stay strictly inside Alpharaum until the customer confirms;
 * only finalized/confirmed Rechnungen are pushed to Lexware Office for E-Rechnung / GoBD / DATEV.
 */
export async function POST(req: Request) {
    try {
        if (isPreviewModeServer()) {
            return NextResponse.json(
                { success: false, preview: true, error: PREVIEW_DEMO_MESSAGES.invoiceWriteBlocked },
                { status: 403 }
            );
        }

        const session = await getAdminSession();
        if (!session || (session.role !== 'admin' && session.role !== 'superadmin')) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        const apiKey = process.env.LEXWARE_API_KEY?.trim();
        if (!apiKey) {
            return NextResponse.json(
                {
                    success: false,
                    configured: false,
                    error: 'Lexware Office API-Schlüssel (LEXWARE_API_KEY) ist noch nicht hinterlegt. Sobald das Lexware-Paket umgestellt ist und LEXWARE_API_KEY in .env.local bzw. Netlify eingetragen wird, funktioniert die Übertragung sofort.',
                },
                { status: 503 }
            );
        }

        const body = await req.json();
        const {
            requestId,
            invoiceNr,
            invoiceDate,
            customerName,
            customerAddress,
            customerEmail,
            customerPhone,
            items,
            hasTax = true,
        } = body as {
            requestId?: string;
            invoiceNr?: string;
            invoiceDate?: string;
            customerName?: string;
            customerAddress?: string;
            customerEmail?: string;
            customerPhone?: string;
            items?: SyncLineItem[];
            hasTax?: boolean;
        };

        if (!customerName || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Kundenname und mindestens eine Position sind erforderlich.' },
                { status: 400 }
            );
        }

        const headers = {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
        };

        const parsedAddr = parseGermanAddress(customerAddress || '');
        const { firstName, lastName } = splitName(customerName);

        // 1. Create Contact in Lexware Office
        const contactPayload: Record<string, unknown> = {
            version: 0,
            roles: { customer: {} },
            person: {
                ...(firstName ? { firstName } : {}),
                lastName,
            },
            addresses: {
                billing: [
                    {
                        street: parsedAddr.street,
                        zip: parsedAddr.zip,
                        city: parsedAddr.city,
                        countryCode: 'DE',
                    },
                ],
            },
        };

        if (customerEmail) {
            contactPayload.emailAddresses = { private: [customerEmail] };
        }
        if (customerPhone) {
            contactPayload.phoneNumbers = { mobile: [customerPhone] };
        }

        const contactRes = await fetch('https://api.lexware.io/v1/contacts', {
            method: 'POST',
            headers,
            body: JSON.stringify(contactPayload),
        });

        let contactId: string | undefined;
        if (contactRes.ok) {
            const contactJson = (await contactRes.json()) as { id?: string };
            contactId = contactJson.id;
        } else {
            const errText = await contactRes.text().catch(() => '');
            console.warn('[Lexware Sync] Contact creation warning:', contactRes.status, errText);
        }

        // 2. Create Draft Invoice (Rechnung) in Lexware Office
        const isoDate = invoiceDate
            ? `${invoiceDate.slice(0, 10)}T00:00:00.000+01:00`
            : `${new Date().toISOString().slice(0, 10)}T00:00:00.000+01:00`;

        const taxRate = hasTax ? 19 : 0;
        const lineItems = items.map((item) => ({
            type: 'custom',
            name: (item.description || 'Umzugsleistung').slice(0, 250),
            quantity: Number(item.qty) > 0 ? Number(item.qty) : 1,
            unitName: 'Stück',
            unitPrice: {
                currency: 'EUR',
                netAmount: Number((Number(item.price) || 0).toFixed(2)),
                taxRatePercentage: taxRate,
            },
        }));

        const invoicePayload = {
            voucherDate: isoDate,
            address: {
                ...(contactId ? { contactId } : {}),
                name: customerName,
                street: parsedAddr.street,
                zip: parsedAddr.zip,
                city: parsedAddr.city,
                countryCode: 'DE',
            },
            lineItems,
            totalPrice: { currency: 'EUR' },
            taxConditions: {
                taxType: hasTax ? 'net' : 'vatfree',
            },
            paymentConditions: {
                paymentTermLabel: 'Zahlbar innerhalb von 7 Tagen ohne Abzug',
                paymentTermDuration: 7,
            },
            title: invoiceNr ? `Rechnung (${invoiceNr})` : 'Rechnung',
            introduction: 'Vielen Dank für Ihren Auftrag bei Alpharaum Umzug.',
            remark: 'Bitte überweisen Sie den Rechnungsbetrag innerhalb von 7 Tagen unter Angabe der Rechnungsnummer.',
        };

        const invoiceRes = await fetch('https://api.lexware.io/v1/invoices', {
            method: 'POST',
            headers,
            body: JSON.stringify(invoicePayload),
        });

        if (!invoiceRes.ok) {
            const errBody = await invoiceRes.text().catch(() => '');
            console.error('[Lexware Sync] Invoice error:', invoiceRes.status, errBody);
            return NextResponse.json(
                {
                    success: false,
                    error: `Lexware Office Fehler (${invoiceRes.status}). Bitte prüfen Sie Ihren API-Schlüssel und die Rechnungsdaten.`,
                },
                { status: 502 }
            );
        }

        const invoiceJson = (await invoiceRes.json()) as { id?: string };
        const lexwareInvoiceId = invoiceJson.id || '';

        // 3. Persist sync metadata in Alpharaum MongoDB
        if (requestId && lexwareInvoiceId) {
            await dbConnect();
            await Invoice.findOneAndUpdate(
                { requestId },
                { lexwareInvoiceId, lexwareSyncedAt: new Date() }
            );
        }

        return NextResponse.json({
            success: true,
            lexwareInvoiceId,
            message: 'Rechnungsentwurf erfolgreich an Lexware Office übertragen!',
        });
    } catch (error) {
        console.error('[Lexware Sync Error]:', error);
        return NextResponse.json(
            { success: false, error: 'Verbindungsfehler zu Lexware Office.' },
            { status: 500 }
        );
    }
}
