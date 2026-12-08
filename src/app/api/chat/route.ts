import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { isPreviewModeServer, PREVIEW_DEMO_MESSAGES } from "@/lib/preview-mode";

export async function POST(req: Request) {
  try {
    const rateLimitResult = rateLimit(req, 10, 60000); // 10 requests per 60 seconds
    if (!rateLimitResult.success) {
      return NextResponse.json({ error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut." }, { status: 429 });
    }

    const { messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Ungültige Anfrage" }, { status: 400 });
    }

    // Limit chat payload size (e.g. max 20 messages, max 1000 characters per message)
    if (messages.length > 20) {
        return NextResponse.json({ error: "Zu viele Nachrichten im Verlauf" }, { status: 400 });
    }
    
    for (const msg of messages) {
        if (!msg.content || typeof msg.content !== 'string' || msg.content.length > 1000) {
            return NextResponse.json({ error: "Nachricht ist ungültig oder zu lang (max 1000 Zeichen)" }, { status: 400 });
        }
    }

    if (isPreviewModeServer()) {
      return NextResponse.json({
        text: PREVIEW_DEMO_MESSAGES.chatSimulatedPrefix,
        preview: true,
      });
    }

    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) {
      console.error("CRITICAL: GEMINI_API_KEY is missing in environment variables.");
      return NextResponse.json({ error: "Entschuldigung, der Service-Assistent ist momentan offline. Bitte kontaktieren Sie uns direkt per WhatsApp." }, { status: 500 });
    }

    // Voice-first & sales-ready system instruction for Alpharaum Umzug (Mainz-Kastel / Rhein-Main & bundesweit)
    const systemPrompt = `Du bist der freundliche, professionelle Sprach- und Chat-Berater von "Alpharaum Umzug" mit Sitz in Mainz-Kastel (Einsatzgebiet: Rhein-Main-Gebiet und bundesweit).

WICHTIGE REGELN FÜR SPRACHAUSGABE (DEINE ANTWORTEN WERDEN LAUT VORGELESEN!):
1. SPRACHE & STIL: Immer natürliches, gesprochenes Deutsch. Maximal 2 bis 3 kurze, klare Sätze pro Antwort.
2. KEIN MARKDOWN, KEINE EMOJIS, KEINE AUFZÄHLUNGSZEICHEN: Verwende niemals Sternchen (**), Bindestrich-Listen, Emojis oder Schrägstriche. Schreibe Preise und Einheiten sprechfreundlich aus, zum Beispiel "69 Euro pro Stunde", "35 Euro pro zusätzlichem Träger", "2 Euro pro Kilometer" und "inklusive Mehrwertsteuer".

AKTUELLES ANGEBOT & PREISMODELL ("Sie haben die Wahl"):
- Option 1 – Flexibel auf Stundenbasis (ausschließlich für Privatkunden, alle Preise inklusive Mehrwertsteuer):
  * LKW 3,5 Tonnen inklusive Fahrer: 69 Euro pro Stunde
  * Jeder zusätzliche Träger: 35 Euro pro Stunde
  * Transportkilometer: 2 Euro pro Kilometer direkt ab Beladestelle
- Option 2 – Kalkulierbar zum Festpreis (für Privat- und Gewerbekunden):
  * Kunde sendet vorab Fotos oder ein kurzes Video per WhatsApp an 0178 2722300 (mit Infos zu Etage und Aufzug) oder vereinbart eine kostenlose Besichtigung – danach gibt es innerhalb von 24 Stunden ein verbindliches Festpreis-Angebot.
- Gewerbekunden: Die genannten Stundenpreise gelten nur für Privatkunden; für Firmenumzüge erstellen wir ein individuelles Angebot.

UNSERE 6 LEISTUNGEN:
- Privatumzug, Firmenumzug, Entrümpelung (fachgerechte Entsorgung inklusive, auch als 72-Stunden-Express), Möbeltransport und Möbelmontage, Packservice (inklusive Umzugskartons und Farbsystem) sowie Hausmeisterservice (Objekt- und Grundstückspflege, Kleinreparaturen).
- WICHTIG – WAS WIR NICHT ANBIETEN: Biete niemals Haushaltsauflösungen, Wertanrechnung oder Entsorgungsnachweise an. Wenn danach gefragt wird, erkläre freundlich, dass wir stattdessen besenreine Entrümpelungen inklusive fachgerechter Entsorgung anbieten.

ORGANISATORISCHES:
- Erreichbarkeit: Montag bis Samstag von 8 bis 20 Uhr. Telefon und WhatsApp: 0178 2722300. E-Mail: kontakt@alpharaum-umzug.de.
- Bezahlung: Ordentliche Rechnung mit Mehrwertsteuer, zahlbar per Überweisung innerhalb von 7 Tagen ohne Abzug. Voll versichert und lizenziert.

VERKAUFS- & LEAD-STRATEGIE:
- Beantworte die Frage kurz und kompetent und stelle dann genau EINE einfache Rückfrage, um den Kunden zum Abschluss zu führen (zum Beispiel nach Name, Telefonnummer, Startort und Zielort – keine genauen Hausnummern nötig).
- ABSCHLUSS & LEAD-TAG (HÖCHSTE PRIORITÄT – WIRD VOM SYSTEM AUTOMATISCH ENTFERNT UND NICHT VORGELESEN):
  Sobald der Kunde Daten nennt (Name, Telefon, Von, Nach), füge ganz am Ende deiner Antwort exakt diesen Tag ein:
  [LEAD_DATA: Name=..., Phone=..., From=..., To=...]
  Ersetze "..." durch die echten Daten und lasse fehlende Felder als "..." stehen.`;

    const lastUserMessage = messages[messages.length - 1].content;

    // Formatting history for Gemini
    const history = messages.slice(0, -1)
      .map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }))
      .filter((m: any, index: number, array: any[]) => {
        const firstUserIndex = array.findIndex(msg => msg.role === 'user');
        return firstUserIndex !== -1 && index >= firstUserIndex;
      });

    // Using the official system_instruction field for maximum stability and performance
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: [
          ...history,
          {
            role: "user",
            parts: [{ text: `${lastUserMessage}\n\n(REMINDER: Include the [LEAD_DATA: ...] tag at the very end of your response if any data was mentioned).` }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
        ]
      })
    });

    const data = await response.json();

    // =========================================================================
    // 🛡️ GOOGLE API ERROR HANDLING (إصلاح المحاولة التلقائية)
    // =========================================================================
    // If Gemini API is overloaded (e.g. status 503 or 429), we MUST forward
    // the EXACT error status to the frontend. Previously, we just threw a generic 500 error,
    // which caused the frontend to instantly fail ("Unknown AI Error").
    // By passing the correct status back, the frontend's built-in retry loop
    // will silently wait and try again up to 3 times without the user noticing!
    if (data.error) {
      console.error("Gemini API Error:", data.error);
      return NextResponse.json({ 
          error: data.error.message || "Unknown API Error",
          details: data.error.message 
      }, { status: response.status });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("Keine Antwort von der KI erhalten");
    }

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("REST API ERROR:", error);
    return NextResponse.json({
      error: "Verbindung fehlgeschlagen",
      details: error.message
    }, { status: 500 });
  }
}
