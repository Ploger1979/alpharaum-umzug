import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';
import { isPreviewModeServer } from '@/lib/preview-mode';

/**
 * Optional Server-side Voice Synthesis (ElevenLabs) for Mustapha's cloned German voice.
 * - In PREVIEW_MODE or when ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID are unset,
 *   returns 204 so the browser seamlessly falls back to native German SpeechSynthesis ($0 cost).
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

        const apiKey = process.env.ELEVENLABS_API_KEY;
        const voiceId = process.env.ELEVENLABS_VOICE_ID;
        if (!apiKey || !voiceId) {
            return new NextResponse(null, { status: 204 });
        }

        const { text } = await req.json();
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return NextResponse.json({ error: 'Text required' }, { status: 400 });
        }

        const cleanText = text.trim().slice(0, 600);
        const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
            method: 'POST',
            headers: {
                'xi-api-key': apiKey,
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
        });

        if (!res.ok) {
            console.error('[Voice TTS] ElevenLabs error:', res.status);
            return new NextResponse(null, { status: 204 });
        }

        const audioBuffer = await res.arrayBuffer();
        return new NextResponse(audioBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'audio/mpeg',
                'Cache-Control': 'no-store',
            },
        });
    } catch (error) {
        console.error('[Voice TTS Error]:', error);
        return new NextResponse(null, { status: 204 });
    }
}
