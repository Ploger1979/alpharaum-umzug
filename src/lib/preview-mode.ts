/**
 * Centralized Preview Mode helpers.
 *
 * Security rule:
 * - Server-side guards (blocking real emails, WhatsApp, AI API calls, webhooks,
 *   and invoice writes) MUST rely strictly on `PREVIEW_MODE === 'true'` (server env).
 * - `NEXT_PUBLIC_PREVIEW_MODE === 'true'` is ONLY for non-security UI indicators.
 */

export function isPreviewModeServer(): boolean {
    return process.env.PREVIEW_MODE === 'true';
}

export function isPreviewModeUI(): boolean {
    return process.env.NEXT_PUBLIC_PREVIEW_MODE === 'true';
}

export function shouldMockExternalServices(): boolean {
    return isPreviewModeServer() || process.env.MOCK_EXTERNAL_SERVICES === 'true';
}

export function getRuntimeSiteUrl(): string {
    const raw =
        process.env.SITE_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.DEPLOY_PRIME_URL ||
        process.env.URL ||
        'https://alpharaum-umzug.de';

    return raw.replace(/\/$/, '');
}

export const PREVIEW_DEMO_MESSAGES = {
    contactSimulated:
        'Vorschau-Modus (Demo): Ihre Test-Nachricht wurde nur simuliert – es wurde keine echte E-Mail oder WhatsApp-Nachricht versendet.',
    quoteSimulated:
        'Vorschau-Modus (Demo): Ihre Test-Anfrage wurde nur simuliert – es wurde keine echte Benachrichtigung versendet.',
    offerEmailSimulated:
        'Vorschau-Modus (Demo): E-Mail-Versand wurde simuliert – es wurde keine echte E-Mail an den Kunden gesendet.',
    invoiceWriteBlocked:
        'Vorschau-Modus: Das Speichern oder Ändern von Rechnungen ist in der Vorschau-Umgebung deaktiviert.',
    chatSimulatedPrefix:
        'Vorschau-Modus (Demo-Assistent): In dieser Vorschau sind kostenpflichtige KI-Anfragen deaktiviert. Für ein echtes Angebot nutzen Sie später den Live-Chat oder das Anfrageformular.',
} as const;
