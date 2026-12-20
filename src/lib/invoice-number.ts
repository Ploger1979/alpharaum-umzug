/**
 * Generates the next sequential Alpharaum invoice number (`AR-RE-YYYY-XXX`)
 * for the given year by scanning all existing invoice numbers to avoid string-sort collisions.
 */
export function getNextInvoiceNumber(existingInvoiceNumbers: string[], year?: number): string {
    const currentYear = year || new Date().getFullYear();
    const prefix = `AR-RE-${currentYear}-`;

    let maxNumber = 0;

    for (const invoiceNr of existingInvoiceNumbers) {
        if (!invoiceNr) continue;

        if (invoiceNr.startsWith(prefix)) {
            const suffix = invoiceNr.slice(prefix.length);
            const num = parseInt(suffix, 10);
            if (!isNaN(num) && num > maxNumber) {
                maxNumber = num;
            }
        }
    }

    const nextNumber = maxNumber + 1;
    const formattedNumber = nextNumber.toString().padStart(3, '0');
    return `${prefix}${formattedNumber}`;
}
