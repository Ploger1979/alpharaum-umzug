import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';
import { isPreviewModeServer } from '@/lib/preview-mode';

// In-memory LRU audio cache so recurring phrases (e.g. welcome greeting) play in ~5ms & save Azure quota
const TTS_CACHE = new Map<string, ArrayBuffer>();
const MAX_CACHE_ENTRIES = 30;

function getCachedAudio(key: string): ArrayBuffer | undefined {
    const hit = TTS_CACHE.get(key);
    if (!hit) return undefined;
    // Refresh LRU order
    TTS_CACHE.delete(key);
    TTS_CACHE.set(key, hit);
    return hit;
}

function setCachedAudio(key: string, buffer: ArrayBuffer): void {
    if (TTS_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = TTS_CACHE.keys().next().value;
        if (oldestKey) TTS_CACHE.delete(oldestKey);
    }
    TTS_CACHE.set(key, buffer);
}

function escapeXml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

/**
 * Server-side Neural Voice Synthesis for Alpharaum's German "Live-Beratung" assistant.
 * Priority:
 * 1. Microsoft Azure Speech Neural TTS (de-DE-ConradNeural — same crystal-clear Edge voice, Free F0: 500k chars/mo)
 *    Configured via AZURE_SPEECH_KEY + AZURE_SPEECH_REGION (+ optional AZURE_SPEECH_VOICE).
 * 2. ElevenLabs (optional, e.g. for Mustapha's cloned German voice)
 *    Configured via ELEVENLABS_API_KEY + ELEVENLABS_VOICE_ID.
 * 3. In PREVIEW_MODE or when neither provider is configured, returns 204 so the browser falls back to native TTS ($0).
 */
export async function POST(req: Request) {
    try {
        if (isPreviewModeServer()) {
            return new NextResponse(null, { status: 204 });
        }

        const limit = rateLimit(req, 12, 60000);
        if (!limit.success) {
            return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
        }

        const azureKey = process.env.AZURE_SPEECH_KEY?.trim();
        const azureRegion = (process.env.AZURE_SPEECH_REGION || 'germanywestcentral').trim();
        const azureVoice = (process.env.AZURE_SPEECH_VOICE || 'de-DE-ConradNeural').trim();

        const elevenKey = process.env.ELEVENLABS_API_KEY?.trim();
        const elevenVoiceId = process.env.ELEVENLABS_VOICE_ID?.trim();

        const hasAzure = Boolean(azureKey && /^[a-z0-9-]+$/i.test(azureRegion));
        const hasEleven = Boolean(elevenKey && elevenVoiceId);

        if (!hasAzure && !hasEleven) {
            return new NextResponse(null, { status: 204 });
        }

        const { text } = await req.json();
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return NextResponse.json({ error: 'Text required' }, { status: 400 });
        }

        const cleanText = text.trim().slice(0, 600);
        const cacheKey = `${hasAzure ? `az:${azureRegion}:${azureVoice}` : `el:${elevenVoiceId}`}:${cleanText}`;
        const cached = getCachedAudio(cacheKey);
        if (cached) {
            return new NextResponse(cached, {
                status: 200,
                headers: {
                    'Content-Type': 'audio/mpeg',
                    'Cache-Control': 'private, max-age=3600',
                    'X-TTS-Cache': 'HIT',
                },
            });
        }

        // 1. Primary: Microsoft Azure Speech Neural TTS (de-DE-ConradNeural)
        if (hasAzure && azureKey) {
            const safeVoice = /^[a-z]{2}-[A-Z]{2}-[A-Za-z0-9]+$/.test(azureVoice)
                ? azureVoice
                : 'de-DE-ConradNeural';
            const ssml = `<speak version='1.0' xml:lang='de-DE'><voice xml:lang='de-DE' name='${safeVoice}'><prosody rate='-2%'>${escapeXml(cleanText)}</prosody></voice></speak>`;

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);
            try {
                const azureRes = await fetch(
                    `https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`,
                    {
                        method: 'POST',
                        headers: {
                            'Ocp-Apim-Subscription-Key': azureKey,
                            'Content-Type': 'application/ssml+xml',
                            // 48kbps 24kHz mono MP3: crystal-clear speech, half the download size & faster start
                            'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
                            'User-Agent': 'AlpharaumUmzugVoiceAssistant',
                        },
                        body: ssml,
                        signal: controller.signal,
                    }
                );

                if (azureRes.ok) {
                    const audioBuffer = await azureRes.arrayBuffer();
                    setCachedAudio(cacheKey, audioBuffer);
                    return new NextResponse(audioBuffer, {
                        status: 200,
                        headers: {
                            'Content-Type': 'audio/mpeg',
                            'Cache-Control': 'private, max-age=3600',
                            'X-TTS-Cache': 'MISS',
                        },
                    });
                }
                console.error('[Voice TTS] Azure Speech error:', azureRes.status);
            } finally {
                clearTimeout(timeoutId);
            }
        }

        // 2. Secondary: ElevenLabs (e.g. Mustapha's cloned voice)
        if (hasEleven && elevenKey && elevenVoiceId) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);
            try {
                const res = await fetch(
                    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(elevenVoiceId)}`,
                    {
                        method: 'POST',
                        headers: {
                            'xi-api-key': elevenKey,
                            'Content-Type': 'application/json',
                            Accept: 'audio/mpeg',
                        },
                        body: JSON.stringify({
                            text: cleanText,
                            model_id: 'eleven_multilingual_v2',
                            voice_settings: {
                                stability: 0.55,
                                similarity_boost: 0.78,
                            },
                        }),
                        signal: controller.signal,
                    }
                );

                if (res.ok) {
                    const audioBuffer = await res.arrayBuffer();
                    setCachedAudio(cacheKey, audioBuffer);
                    return new NextResponse(audioBuffer, {
                        status: 200,
                        headers: {
                            'Content-Type': 'audio/mpeg',
                            'Cache-Control': 'private, max-age=3600',
                            'X-TTS-Cache': 'MISS',
                        },
                    });
                }
                console.error('[Voice TTS] ElevenLabs error:', res.status);
            } finally {
                clearTimeout(timeoutId);
            }
        }

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('[Voice TTS Error]:', error);
        return new NextResponse(null, { status: 204 });
    }
}
