'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
    X,
    Send,
    User,
    Bot,
    Loader2,
    Plus,
    MessageSquare,
    Headphones,
    Mic,
    MicOff,
    Volume2,
    VolumeX,
    Phone,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { isLeadComplete } from '@/lib/chat-lead-validation';
import { BRAND } from '@/lib/brand';

type Message = {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
};

interface BrowserSpeechRecognition {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((event: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
}

export default function Chatbot() {
    const t = useTranslations('Chatbot');
    const [isOpen, setIsOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [speechSupported, setSpeechSupported] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const ttsCacheRef = useRef<Map<string, string>>(new Map());
    const inFlightTtsRef = useRef<Map<string, Promise<string | null>>>(new Map());

    const [leadInfo, setLeadInfo] = useState({ name: '', phone: '', from: '', to: '' });
    const [leadSent, setLeadSent] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const win = window as unknown as {
            SpeechRecognition?: new () => BrowserSpeechRecognition;
            webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
        };
        if (win.SpeechRecognition || win.webkitSpeechRecognition) {
            setSpeechSupported(true);
        }

        // Pre-warm browser TTS voices (Chrome/Edge load Neural/Natural voices asynchronously)
        if ('speechSynthesis' in window) {
            window.speechSynthesis.getVoices();
        }

        const handleMobileMenuToggle = (e: Event) => {
            const customEvent = e as CustomEvent<{ open: boolean }>;
            const open = Boolean(customEvent.detail?.open);
            setMobileMenuOpen(open);
            if (open) setIsOpen(false);
        };
        window.addEventListener('mobile-menu-toggle', handleMobileMenuToggle);
        return () => window.removeEventListener('mobile-menu-toggle', handleMobileMenuToggle);
    }, []);

    const stopAllAudio = useCallback(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
    }, []);

    const sanitizeForSpeech = (raw: string): string => {
        return raw
            .replace(/\[LEAD_DATA:.*?\]/g, '')
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
            .replace(/\*\*|__|`|#|\*/g, '')
            .replace(/€\s*\/\s*Std\.?/gi, ' Euro pro Stunde')
            .replace(/€\s*\/\s*km/gi, ' Euro pro Kilometer')
            .replace(/inkl\.\s*MwSt\.?/gi, 'inklusive Mehrwertsteuer')
            .replace(/3,5\s*t\b/gi, '3,5 Tonnen')
            .replace(/\s+/g, ' ')
            .trim();
    };

    const fetchNeuralAudioUrl = useCallback(async (spokenText: string): Promise<string | null> => {
        const cached = ttsCacheRef.current.get(spokenText);
        if (cached) return cached;

        const existingPromise = inFlightTtsRef.current.get(spokenText);
        if (existingPromise) return existingPromise;

        const promise = (async () => {
            try {
                const ttsRes = await fetch('/api/voice-tts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: spokenText }),
                });
                if (ttsRes.status === 200) {
                    const blob = await ttsRes.blob();
                    const url = URL.createObjectURL(blob);
                    ttsCacheRef.current.set(spokenText, url);
                    return url;
                }
            } catch {
                // Fall back to browser speech synthesis
            } finally {
                inFlightTtsRef.current.delete(spokenText);
            }
            return null;
        })();

        inFlightTtsRef.current.set(spokenText, promise);
        return promise;
    }, []);

    // Pre-warm the welcome greeting audio in the background so clicking "Live-Beratung" speaks instantaneously (0ms wait)
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const welcomeSpoken = sanitizeForSpeech(t('welcome'));
        if (!welcomeSpoken) return;
        const timer = window.setTimeout(() => {
            void fetchNeuralAudioUrl(welcomeSpoken);
        }, 1200);
        return () => window.clearTimeout(timer);
    }, [fetchNeuralAudioUrl, t]);

    // Revoke cached blob URLs on unmount
    useEffect(() => {
        const cache = ttsCacheRef.current;
        return () => {
            cache.forEach((url) => URL.revokeObjectURL(url));
            cache.clear();
        };
    }, []);

    const speakGerman = useCallback(
        async (text: string) => {
            const spokenText = sanitizeForSpeech(text);
            if (!spokenText || typeof window === 'undefined') return;
            stopAllAudio();

            // 1. Try server-side Neural TTS (Azure ConradNeural / ElevenLabs) with instant cache/prefetch
            try {
                const url = await fetchNeuralAudioUrl(spokenText);
                if (url) {
                    const audio = new Audio(url);
                    audioRef.current = audio;
                    await audio.play();
                    return;
                }
            } catch {
                // Fall back to browser speech synthesis
            }

            // 2. Fallback: select the best natural male German voice available ($0 cost)
            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(spokenText);
                utterance.lang = 'de-DE';
                utterance.rate = 0.98;
                utterance.pitch = 0.95;

                const voices = window.speechSynthesis.getVoices();
                const deVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('de'));
                const pickBestMaleGermanVoice = (list: SpeechSynthesisVoice[]) => {
                    const preferredPatterns = [
                        /conrad.*natural|killian.*natural|florian.*natural/i,
                        /conrad|killian|florian/i,
                        /markus|martin|yannick/i,
                        /stefan/i,
                        /google deutsch/i,
                        /natural|neural|online/i,
                    ];
                    for (const pattern of preferredPatterns) {
                        const match = list.find((v) => pattern.test(v.name));
                        if (match) return match;
                    }
                    return list.find((v) => v.lang.toLowerCase() === 'de-de') || list[0];
                };

                const bestVoice = pickBestMaleGermanVoice(deVoices);
                if (bestVoice) utterance.voice = bestVoice;
                window.speechSynthesis.speak(utterance);
            }
        },
        [fetchNeuralAudioUrl, stopAllAudio]
    );

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const startNewChat = useCallback(() => {
        stopAllAudio();
        setMessages([
            {
                id: '1',
                text: t('welcome'),
                sender: 'bot',
                timestamp: new Date(),
            },
        ]);
        setInputValue('');
        setIsTyping(false);
        setLeadSent(false);
        setLeadInfo({ name: '', phone: '', from: '', to: '' });
    }, [stopAllAudio, t]);

    useEffect(() => {
        if (messages.length === 0) startNewChat();
    }, [messages.length, startNewChat]);

    const handleWhatsAppDirect = useCallback(
        (sameTab = false) => {
            let message = `Hallo ${BRAND.name}, ich habe eine Frage zu einem Umzug.`;
            if (leadInfo.name || leadInfo.phone) {
                message = `Hallo ${BRAND.name}, ich bin ${leadInfo.name || '[Name]'}. Meine Nummer ist ${leadInfo.phone || '[Telefon]'}. Ich hätte gerne ein Angebot für meinen Umzug.`;
            }
            const url = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
            if (sameTab) {
                window.location.href = url;
            } else {
                window.open(url, '_blank');
            }
        },
        [leadInfo]
    );

    // Smart Lead Catching Logic
    useEffect(() => {
        if (isLeadComplete(leadInfo) && !leadSent) {
            fetch('/api/send-lead', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: leadInfo.name,
                    phone: leadInfo.phone,
                    from: leadInfo.from,
                    to: leadInfo.to,
                    message: messages.map((m) => `[${m.sender}] ${m.text}`).join('\n'),
                }),
            })
                .then(async (res) => {
                    const data = await res.json();
                    if (res.ok) {
                        setLeadSent(true);
                        const reply = data.preview
                            ? data.message ||
                              'Vorschau-Modus (Demo): Ihre Anfrage wurde simuliert – kein echter Versand.'
                            : 'Vielen Dank! Ihre Umzugsdaten wurden erfolgreich übermittelt. Ich leite Sie nun direkt zu unserem WhatsApp-Kundenservice weiter...';

                        setMessages((prev) => [
                            ...prev,
                            {
                                id: (Date.now() + 10).toString(),
                                text: reply,
                                sender: 'bot',
                                timestamp: new Date(),
                            },
                        ]);

                        if (!data.preview) {
                            setTimeout(() => {
                                handleWhatsAppDirect(true);
                            }, 2000);
                        }
                    }
                })
                .catch((err) => console.error('Network error sending lead:', err));
        }
    }, [leadInfo, leadSent, messages, handleWhatsAppDirect]);

    const sendUserText = useCallback(
        async (rawText: string, shouldSpeakReply: boolean) => {
            const userText = rawText.trim();
            if (!userText || isTyping) return;

            const userMsg: Message = {
                id: Date.now().toString(),
                text: userText,
                sender: 'user',
                timestamp: new Date(),
            };

            const nextHistory = [...messages, userMsg];
            setMessages(nextHistory);
            setInputValue('');
            setIsTyping(true);

            try {
                let response: Response | undefined;
                let retries = 0;
                const maxRetries = 3;

                while (retries < maxRetries) {
                    response = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            messages: nextHistory.map((m) => ({
                                role: m.sender === 'user' ? 'user' : 'assistant',
                                content: m.text,
                            })),
                        }),
                    });

                    if (response.ok) break;

                    const errorData = await response.json();
                    if (
                        response.status === 503 ||
                        response.status === 429 ||
                        errorData.details?.includes('high demand')
                    ) {
                        retries++;
                        if (retries < maxRetries) {
                            await new Promise((res) => setTimeout(res, 2000 * retries));
                            continue;
                        }
                    }

                    throw new Error(errorData.details || 'Unknown AI error');
                }

                if (!response || !response.ok) throw new Error('Connection failed after retries');

                const data = await response.json();

                if (data.text) {
                    let cleanText: string = data.text;
                    const nameMatch = cleanText.match(/Name=([^,\]]*)/);
                    const phoneMatch = cleanText.match(/Phone=([^,\]]*)/);
                    const fromMatch = cleanText.match(/From=([^,\]]*)/);
                    const toMatch = cleanText.match(/To=([^,\]]*)/);

                    if (nameMatch || phoneMatch || fromMatch || toMatch) {
                        const extractedName = nameMatch ? nameMatch[1].trim() : '';
                        const extractedPhone = phoneMatch ? phoneMatch[1].trim() : '';
                        const extractedFrom = fromMatch ? fromMatch[1].trim() : '';
                        const extractedTo = toMatch ? toMatch[1].trim() : '';

                        if (extractedName && extractedName !== '...')
                            setLeadInfo((prev) => ({ ...prev, name: extractedName }));
                        if (extractedPhone && extractedPhone !== '...')
                            setLeadInfo((prev) => ({ ...prev, phone: extractedPhone }));
                        if (extractedFrom && extractedFrom !== '...')
                            setLeadInfo((prev) => ({ ...prev, from: extractedFrom }));
                        if (extractedTo && extractedTo !== '...')
                            setLeadInfo((prev) => ({ ...prev, to: extractedTo }));

                        cleanText = cleanText.replace(/\[LEAD_DATA:.*?\]/g, '').trim();
                    }

                    setMessages((prev) => [
                        ...prev,
                        {
                            id: (Date.now() + 1).toString(),
                            text: cleanText,
                            sender: 'bot',
                            timestamp: new Date(),
                        },
                    ]);

                    if (shouldSpeakReply) {
                        speakGerman(cleanText);
                    }
                } else {
                    throw new Error(data.details || 'Unknown AI error');
                }
            } catch (error) {
                console.error('Chat error:', error);
                setMessages((prev) => [
                    ...prev,
                    {
                        id: (Date.now() + 1).toString(),
                        text: 'Entschuldigung, ich habe momentan Verbindungsprobleme. Bitte nutzen Sie WhatsApp oder rufen Sie uns direkt an.',
                        sender: 'bot',
                        timestamp: new Date(),
                    },
                ]);
            } finally {
                setIsTyping(false);
            }
        },
        [isTyping, messages, speakGerman]
    );

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        await sendUserText(inputValue, voiceEnabled);
    };

    const toggleVoiceInput = useCallback(() => {
        if (typeof window === 'undefined') return;

        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const win = window as unknown as {
            SpeechRecognition?: new () => BrowserSpeechRecognition;
            webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
        };
        const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
        if (!SpeechRec) return;

        stopAllAudio();
        const recognition = new SpeechRec();
        recognition.lang = 'de-DE';
        recognition.interimResults = false;
        recognition.continuous = false;

        recognition.onresult = (event) => {
            const transcript = event.results?.[0]?.[0]?.transcript;
            if (transcript) {
                setVoiceEnabled(true);
                sendUserText(transcript, true);
            }
        };

        recognition.onerror = () => {
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        try {
            recognition.start();
        } catch {
            setIsListening(false);
        }
    }, [isListening, sendUserText, stopAllAudio]);

    const openTalkWithUs = () => {
        setIsOpen(true);
        setVoiceEnabled(true);
        if (messages.length <= 1) {
            speakGerman(t('welcome'));
        }
    };

    return (
        <>
            {/* BOTTOM-RIGHT: Unified Floating Action Cluster (Live-Beratung + Phone + WhatsApp) */}
            {!mobileMenuOpen && (
                <div className="print:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] right-4 sm:bottom-16 sm:right-6 z-40 flex flex-col items-end gap-2.5 sm:gap-3">
                    {/* Sleek Dark-Emerald "Live-Beratung" Voice & AI Assistant Pill */}
                    <motion.button
                        type="button"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={isOpen ? () => { stopAllAudio(); setIsOpen(false); } : openTalkWithUs}
                        aria-label={isOpen ? 'Live-Beratung schließen' : 'Live-Beratung – Sprach- und Chat-Assistent öffnen'}
                        className="inline-flex items-center gap-2.5 bg-[#07261C] hover:bg-[#0F3D32] dark:bg-[#13221C] dark:hover:bg-[#1A2E26] text-white px-4 sm:px-5 py-3 rounded-full shadow-[0_12px_32px_rgba(7,38,28,0.38)] border border-[#E5B842]/60 font-bold text-xs sm:text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                        <span className="relative flex items-center justify-center">
                            <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-[#34D399]" />
                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#34D399] animate-ping opacity-75" />
                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#34D399]" />
                        </span>
                        <span>{isOpen ? 'Beratung schließen' : 'Live-Beratung'}</span>
                    </motion.button>

                    {/* Direct Phone + WhatsApp Buttons (collapsed while chat window is open to avoid clutter) */}
                    {!isOpen && (
                        <>
                            {/* Direct Phone Button */}
                            <a
                                href={BRAND.phoneHref}
                                aria-label="Telefonisch anrufen"
                                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 dark:bg-[#13221C]/95 backdrop-blur-md text-foreground border-2 border-[#D4AF37]/70 shadow-lg flex items-center justify-center hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                                <Phone className="w-5 h-5 text-[#0F3D32] dark:text-[#E5B842]" />
                            </a>

                            {/* WhatsApp Floating Button */}
                            <motion.a
                                href={`https://wa.me/${BRAND.whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ scale: 1.07 }}
                                whileTap={{ scale: 0.93 }}
                                className="relative w-12 h-12 sm:w-13 sm:h-13 bg-[#25D366] text-white rounded-full shadow-[0_8px_24px_rgba(37,211,102,0.35)] flex items-center justify-center border-2 border-white dark:border-[#13221C] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                                aria-label="WhatsApp Chat öffnen"
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
                                </svg>
                            </motion.a>
                        </>
                    )}
                </div>
            )}

            {/* Smart Voice + Text Chat Window (Anchored Bottom-Right above Live-Beratung Pill) */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 60, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 60, scale: 0.94 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                        className="print:hidden fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[78vh] bg-card/98 dark:bg-[#0B1411]/98 backdrop-blur-2xl rounded-3xl shadow-[0_25px_65px_rgba(0,0,0,0.32)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.75)] overflow-hidden border border-border dark:border-[#D7A33D]/30 flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-[#07261C] dark:bg-[#13221C] p-4 text-white flex items-center justify-between border-b border-[#D7A33D]/25">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-11 h-11 bg-gradient-to-br from-[#F5D77F] via-[#D7A33D] to-[#B88728] rounded-2xl flex items-center justify-center shadow-md">
                                        <Bot size={22} className="text-[#08110D]" />
                                    </div>
                                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-[#07261C] rounded-full" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                                        Alpharaum Sprach-Assistent
                                    </h3>
                                    <span className="text-[11px] text-[#A1B8AD]">
                                        Sprache &amp; Chat · 24/7 verfügbar
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (voiceEnabled) stopAllAudio();
                                        setVoiceEnabled((v) => !v);
                                    }}
                                    title={voiceEnabled ? 'Sprachausgabe stumm' : 'Sprachausgabe aktivieren'}
                                    aria-label={voiceEnabled ? 'Sprachausgabe ausschalten' : 'Sprachausgabe einschalten'}
                                    className="p-2 hover:bg-white/10 rounded-xl transition-colors text-[#F5D77F]"
                                >
                                    {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} className="opacity-60" />}
                                </button>
                                <button
                                    type="button"
                                    onClick={startNewChat}
                                    title={t('newChat')}
                                    aria-label={t('newChat')}
                                    className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/80 hover:text-white"
                                >
                                    <Plus size={18} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        stopAllAudio();
                                        setIsOpen(false);
                                    }}
                                    aria-label="Schließen"
                                    className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/80 hover:text-white"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/60 dark:bg-[#0B1411]">
                            {messages.map((msg) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex items-end gap-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div
                                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                                msg.sender === 'user'
                                                    ? 'bg-gradient-to-br from-[#F5D77F] to-[#D7A33D] text-[#08110D]'
                                                    : 'bg-card dark:bg-[#13221C] text-[#D7A33D] border border-border dark:border-[#D7A33D]/30'
                                            }`}
                                        >
                                            {msg.sender === 'user' ? <User size={13} /> : <Bot size={13} />}
                                        </div>
                                        <div
                                            className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                                                msg.sender === 'user'
                                                    ? 'bg-gradient-to-br from-[#F5D77F] via-[#E5B842] to-[#D7A33D] text-[#08110D] font-medium rounded-br-none shadow-sm'
                                                    : 'bg-card dark:bg-[#13221C] text-foreground border border-border dark:border-[#233B31] rounded-bl-none shadow-xs'
                                            }`}
                                        >
                                            {msg.text}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-card dark:bg-[#13221C] px-4 py-3 rounded-2xl rounded-bl-none border border-border flex items-center gap-2 text-xs text-muted-foreground">
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-gold" />
                                        <span>Schreibt...</span>
                                    </div>
                                </div>
                            )}

                            {/* Quick-Reply Smart Choice Chips (shown at start of chat to guide customers immediately) */}
                            {messages.length <= 1 && !isTyping && (
                                <div className="flex flex-col gap-2 pt-1">
                                    {[
                                        {
                                            label: 'Stundenbasis (ab 69 €/Std.)',
                                            prompt: 'Ich interessiere mich für das Stundenbasis-Angebot ab 69 Euro pro Stunde.',
                                        },
                                        {
                                            label: 'Kostenloses Festpreis-Angebot',
                                            prompt: 'Ich möchte gerne ein kostenloses Festpreis-Angebot für meinen Umzug.',
                                        },
                                        {
                                            label: 'Entrümpelung / Hausmeisterservice',
                                            prompt: 'Ich brauche Infos zu Entrümpelung oder Hausmeisterservice.',
                                        },
                                    ].map((chip) => (
                                        <button
                                            key={chip.label}
                                            type="button"
                                            onClick={() => sendUserText(chip.prompt, voiceEnabled)}
                                            className="w-full text-left text-xs font-bold text-emerald bg-card hover:bg-[#0F3D32] hover:text-white px-3.5 py-2.5 rounded-xl border border-[#0F3D32]/25 shadow-2xs transition-all flex items-center justify-between"
                                        >
                                            <span>{chip.label}</span>
                                            <span className="opacity-70">→</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div className="pt-1 flex justify-center">
                                <button
                                    type="button"
                                    onClick={() => handleWhatsAppDirect(false)}
                                    className="inline-flex items-center gap-2 text-xs font-bold text-[#128C7E] bg-[#25D366]/10 hover:bg-[#25D366]/20 px-4 py-2 rounded-full transition-colors border border-[#25D366]/25"
                                >
                                    <MessageSquare size={13} />
                                    <span>{t('whatsappFallback')}</span>
                                </button>
                            </div>
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input + Microphone Voice Trigger */}
                        <form
                            onSubmit={handleSend}
                            className="p-3.5 bg-card dark:bg-[#13221C] border-t border-border dark:border-[#233B31] flex items-center gap-2"
                        >
                            {speechSupported && (
                                <button
                                    type="button"
                                    onClick={toggleVoiceInput}
                                    aria-label={isListening ? 'Aufnahme stoppen' : 'Per Sprache sprechen'}
                                    title={isListening ? 'Aufnahme stoppen' : 'Sprechen (Deutsch)'}
                                    className={`p-2.5 rounded-xl border transition-all shrink-0 ${
                                        isListening
                                            ? 'bg-red-500 text-white border-red-400 animate-pulse shadow-md'
                                            : 'bg-background dark:bg-[#0B1411] text-emerald dark:text-gold border-border dark:border-[#233B31] hover:border-gold'
                                    }`}
                                >
                                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                                </button>
                            )}
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder={isListening ? 'Ich höre zu (Deutsch)...' : t('placeholder')}
                                className="flex-1 bg-background dark:bg-[#0B1411] text-foreground placeholder:text-muted-foreground text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#D7A33D] border border-border dark:border-[#233B31]"
                            />
                            <button
                                type="submit"
                                disabled={!inputValue.trim() || isTyping}
                                aria-label="Senden"
                                className="bg-gradient-to-br from-[#F5D77F] via-[#E5B842] to-[#C8962E] hover:brightness-105 text-[#08110D] p-2.5 rounded-xl disabled:opacity-40 transition-all shrink-0 shadow-sm"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
