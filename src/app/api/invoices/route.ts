import { NextResponse } from 'next/server';
import { getAdminSession } from '@/app/actions/auth';
import dbConnect from '@/lib/mongodb';
import Invoice from '@/models/Invoice';
import { getNextInvoiceNumber } from '@/lib/invoice-number';
import { isPreviewModeServer, PREVIEW_DEMO_MESSAGES } from '@/lib/preview-mode';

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

        await dbConnect();
        const data = await req.json();

        // Server-side validation: refuse empty or 0 € invoices
        const hasValidItem =
            Array.isArray(data.items) &&
            data.items.some(
                (i: any) =>
                    typeof i?.description === 'string' &&
                    i.description.trim().length > 0 &&
                    Number(i?.qty) > 0 &&
                    Number(i?.price) > 0
            );
        if (!data.customerName?.trim() || !data.customerAddress?.trim() || !hasValidItem || Number(data.total) <= 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Bitte füllen Sie Kundenname, Kundenadresse und mindestens eine Position mit Betrag > 0 € aus.',
                },
                { status: 400 }
            );
        }
        
        // Find if invoice already exists for this request
        let invoice = await Invoice.findOne({ requestId: data.requestId });
        
        if (invoice) {
            // Update existing
            invoice = await Invoice.findOneAndUpdate(
                { requestId: data.requestId },
                data,
                { new: true }
            );
        } else {
            // Create new: Auto-generate Alpharaum invoiceNr based on current year
            const currentYear = new Date().getFullYear();
            const prefix = `AR-RE-${currentYear}-`;
            
            // Fetch ALL invoice numbers for this year to find the true max
            // This is safer than just sort({ invoiceNr: -1 }) which can fail on string sorting "RE-2026-10" vs "RE-2026-2"
            const yearInvoices = await Invoice.find({ 
                invoiceNr: { $regex: `^${prefix}` } 
            }, 'invoiceNr').lean();

            const existingNumbers = yearInvoices.map((inv: any) => inv.invoiceNr);
            
            data.invoiceNr = getNextInvoiceNumber(existingNumbers, currentYear);

            invoice = await Invoice.create(data);
        }

        return NextResponse.json({ success: true, invoice, newInvoiceNr: data.invoiceNr });
    } catch (error: any) {
        console.error('Invoice API Error:', error);
        return NextResponse.json({ success: false, error: 'Interner Serverfehler' }, { status: 500 });
    }
}
