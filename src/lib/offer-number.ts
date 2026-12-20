/**
 * Generates the next sequential Alpharaum offer number (`AR-ANG-YYYY-XXX`)
 * for the given year. Offers stay inside Alpharaum until confirmed by the customer.
 */
export function getNextOfferNumber(existingOfferNumbers: string[], year?: number): string {
    const currentYear = year || new Date().getFullYear();
    const prefix = `AR-ANG-${currentYear}-`;

    let maxNumber = 0;

    for (const offerNr of existingOfferNumbers) {
        if (!offerNr) continue;

        if (offerNr.startsWith(prefix)) {
            const suffix = offerNr.slice(prefix.length);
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
