/**
 * Generates a crisp A4 PDF from an HTML element (`#offer-paper` or `#invoice`).
 * Always sets `pdf.setDisplayMode('fullpage', 'single')` so Chrome, Edge, and Adobe Reader
 * open the document cleanly centered as a normal A4 page (never stretched full-width).
 */
export async function downloadElementAsA4Pdf(elementId: string, filename: string): Promise<void> {
    const targetEl = document.getElementById(elementId);
    if (!targetEl) {
        throw new Error('Dokument-Element nicht gefunden.');
    }

    const { jsPDF } = await import('jspdf');
    const html2canvasModule = await import('html2canvas-pro');
    const html2canvas = (html2canvasModule as any).default || html2canvasModule;

    const canvas = await html2canvas(targetEl, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1440,
        onclone: (clonedDoc: Document) => {
            const clonedEl = clonedDoc.getElementById(elementId);
            if (clonedEl) {
                // Unconstrain ancestor flex/grid wrappers so the cloned A4 paper always renders at exact 794px (210mm) width
                let parent = clonedEl.parentElement;
                while (parent && parent !== clonedDoc.body) {
                    parent.style.width = 'auto';
                    parent.style.maxWidth = 'none';
                    parent.style.minWidth = '0';
                    parent.style.overflow = 'visible';
                    parent = parent.parentElement;
                }

                clonedEl.style.width = '794px';
                clonedEl.style.minWidth = '794px';
                clonedEl.style.maxWidth = '794px';
                clonedEl.style.zoom = '1';
                clonedEl.style.transform = 'none';
                clonedEl.style.boxShadow = 'none';
                clonedEl.style.margin = '0';
                // Hide watermark layer during PDF capture to prevent ghosting artifacts
                clonedEl.querySelectorAll('[data-pdf-watermark]').forEach((wm) => {
                    (wm as HTMLElement).style.display = 'none';
                });
            }
        },
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    // Crucial: Open centered as a normal full A4 page instead of zoomed-in Fit Width
    pdf.setDisplayMode('fullpage', 'single');

    const pageWidth = 210;
    const pageHeight = 297;
    const pdfHeight = (canvas.height * pageWidth) / canvas.width;

    if (pdfHeight <= pageHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pdfHeight);
    } else if (pdfHeight <= 370) {
        // Fit cleanly onto ONE crisp centered A4 page
        const scale = pageHeight / pdfHeight;
        const scaledWidth = pageWidth * scale;
        const xOffset = (pageWidth - scaledWidth) / 2;
        pdf.addImage(imgData, 'PNG', xOffset, 0, scaledWidth, pageHeight);
    } else {
        let heightLeft = pdfHeight;
        let position = 0;
        pdf.addImage(imgData, 'PNG', 0, position, pageWidth, pdfHeight);
        heightLeft -= pageHeight;
        while (heightLeft > 0) {
            position = heightLeft - pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pageWidth, pdfHeight);
            heightLeft -= pageHeight;
        }
    }

    const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    pdf.save(safeName);
}
