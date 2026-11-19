'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { MessageCircle, X, Send, User, Bot, Loader2, Plus, MessageSquare, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { isLeadComplete } from '@/lib/chat-lead-validation';
import { BRAND } from '@/lib/brand';

type Message = {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
};

export default function Chatbot() {
    const t = useTranslations('Chatbot');
    const [isOpen, setIsOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMobileMenuToggle = (e: Event) => {
            const customEvent = e as CustomEvent<{ open: boolean }>;
            const open = Boolean(customEvent.detail?.open);
            setMobileMenuOpen(open);
            if (open) setIsOpen(false);
        };
        window.addEventListener('mobile-menu-toggle', handleMobileMenuToggle);
        return () => window.removeEventListener('mobile-menu-toggle', handleMobileMenuToggle);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const startNewChat = () => {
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
    };

    useEffect(() => {
        if (messages.length === 0) startNewChat();
    }, [t]);

    const [leadInfo, setLeadInfo] = useState({ name: '', phone: '', from: '', to: '' });
    const [leadSent, setLeadSent] = useState(false);

    const handleWhatsAppDirect = (sameTab = false) => {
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
    };

    // =========================================================================
    // 🧠 SMART LEAD CATCHING LOGIC (الاصطياد الذكي للزبائن)
    // =========================================================================
    // Why do we require all 4 fields (name, phone, from, to)?
    // Previously, the bot sent the email as soon as it got the phone number.
    // This caused empty reports without distance/financial calculations.
    // Now, the bot is forced to wait and ask the user until ALL data is collected.
    // Once all 4 fields are present, it fires ONE perfect email with all AI calculations!
    useEffect(() => {
        if (isLeadComplete(leadInfo) && !leadSent) {
            console.log("Attempting to send lead email...", leadInfo);
            fetch('/api/send-lead', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: leadInfo.name,
                    phone: leadInfo.phone,
                    from: leadInfo.from,
                    to: leadInfo.to,
                    message: messages.map(m => `[${m.sender}] ${m.text}`).join('\n')
                })
            })
            .then(async res => {
                const data = await res.json();
                if (res.ok) {
                    console.log("Lead email sent successfully!", data);
                    setLeadSent(true);

                    // Add a friendly bot message
                    setMessages(prev => [...prev, {
                        id: (Date.now() + 10).toString(),
                        text: "Vielen Dank! Ihre Umzugsdaten wurden erfolgreich übermittelt. Ich leite Sie nun direkt zu unserem WhatsApp-Kundenservice weiter, damit wir Ihre Anfrage persönlich besprechen können...",
                        sender: 'bot',
                        timestamp: new Date()
                    }]);

                    // Automatically redirect to WhatsApp in the same tab after 2 seconds (avoids popup blockers)
                    setTimeout(() => {
                        handleWhatsAppDirect(true);
                    }, 2000);
                } else {
                    console.error("Lead email failed server-side:", data);
                }
            })
            .catch(err => console.error("Network error sending lead:", err));
        }
    }, [leadInfo, leadSent, messages]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim() || isTyping) return;

        const userText = inputValue.trim();
        const userMsg: Message = {
            id: Date.now().toString(),
            text: userText,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        try {
            let response;
            let retries = 0;
            const maxRetries = 3;
            
            // Auto-Retry Loop for High Demand / Rate Limits
            while (retries < maxRetries) {
                response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: messages.concat(userMsg).map(m => ({
                            role: m.sender === 'user' ? 'user' : 'assistant',
                            content: m.text
                        }))
                    })
                });

                if (response.ok) break; // Success!
                
                const errorData = await response.json();
                // If it's a "High Demand" or "Rate Limit" error, wait and retry
                if (response.status === 503 || response.status === 429 || errorData.details?.includes("high demand")) {
                    retries++;
                    if (retries < maxRetries) {
                        // Wait for 2 seconds before next retry
                        await new Promise(res => setTimeout(res, 2000 * retries));
                        continue;
                    }
                }
                
                throw new Error(errorData.details || "Unknown AI error");
            }

            if (!response || !response.ok) throw new Error("Connection failed after retries");

            const data = await response.json();
            
            if (data.text) {
                let cleanText = data.text;
                
                // ROBUST LEAD EXTRACTION
                const nameMatch = cleanText.match(/Name=([^,\]]*)/);
                const phoneMatch = cleanText.match(/Phone=([^,\]]*)/);
                const fromMatch = cleanText.match(/From=([^,\]]*)/);
                const toMatch = cleanText.match(/To=([^,\]]*)/);
                
                if (nameMatch || phoneMatch || fromMatch || toMatch) {
                    const extractedName = nameMatch ? nameMatch[1].trim() : '';
                    const extractedPhone = phoneMatch ? phoneMatch[1].trim() : '';
                    const extractedFrom = fromMatch ? fromMatch[1].trim() : '';
                    const extractedTo = toMatch ? toMatch[1].trim() : '';
                    
                    if (extractedName && extractedName !== '...') setLeadInfo(prev => ({ ...prev, name: extractedName }));
                    if (extractedPhone && extractedPhone !== '...') setLeadInfo(prev => ({ ...prev, phone: extractedPhone }));
                    if (extractedFrom && extractedFrom !== '...') setLeadInfo(prev => ({ ...prev, from: extractedFrom }));
                    if (extractedTo && extractedTo !== '...') setLeadInfo(prev => ({ ...prev, to: extractedTo }));
                    
                    // AGGRESSIVE CLEANING: Remove any instance of the tag completely
                    cleanText = cleanText.replace(/\[LEAD_DATA:.*?\]/g, '').trim();
                }

                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    text: cleanText,
                    sender: 'bot',
                    timestamp: new Date(),
                }]);
            } else {
                throw new Error(data.details || "Unknown AI error");
            }
        } catch (error: any) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                text: `Entschuldigung, technischer Fehler: ${error.message}. Bitte versuchen Sie es gleich erneut.`,
                sender: 'bot',
                timestamp: new Date(),
            }]);
        } finally {
            setIsTyping(false);
        }
    };



    return (
        <>
            {/* Container for Floating Buttons (Stacked Vertically; hidden when mobile menu is open) */}
            {!mobileMenuOpen && (
            <div className="print:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-3 sm:gap-4">
                
                {/* Chatbot Smart Trigger Button */}
                <motion.button
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setIsOpen(!isOpen)}
                    className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 dark:bg-[#13221C]/95 backdrop-blur-2xl text-foreground shadow-[0_10px_28px_rgba(215,163,61,0.32)] hover:shadow-[0_14px_38px_rgba(215,163,61,0.52)] flex items-center justify-center border-2 border-[#D7A33D] transition-all duration-300 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                    aria-label={t('title')}
                >
                    {isOpen ? (
                        <X className="w-6 h-6 sm:w-7 sm:h-7 text-foreground transition-transform duration-300 group-hover:rotate-90" />
                    ) : (
                        <div className="relative flex items-center justify-center">
                            <Bot className="w-6 h-6 sm:w-7 sm:h-7 text-[#D7A33D] transition-transform duration-300 group-hover:scale-110" />
                            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 absolute -top-1 -right-2 text-[#E5B842] animate-pulse" />
                        </div>
                    )}
                    {!isOpen && (
                        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D7A33D] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#D7A33D] border-2 border-white dark:border-[#13221C]"></span>
                        </span>
                    )}
                </motion.button>

                {/* WhatsApp Floating Button (Hides when Chat is open to save screen space) */}
                <AnimatePresence>
                    {!isOpen && (
                        <motion.a
                            href={`https://wa.me/${BRAND.whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            className="relative w-12 h-12 sm:w-14 sm:h-14 bg-[#25D366] text-white rounded-full shadow-[0_8px_24px_rgba(37,211,102,0.35)] flex items-center justify-center border-2 border-white dark:border-[#13221C] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                            aria-label="WhatsApp Chat öffnen"
                        >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                            </svg>
                            <span className="absolute -inset-1 rounded-full border-2 border-[#25D366] animate-ping opacity-20 pointer-events-none"></span>
                        </motion.a>
                    )}
                </AnimatePresence>
            </div>
            )}

            {/* Smart Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 80, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 80, scale: 0.9 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                        className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[420px] h-[600px] max-h-[80vh] bg-card/95 dark:bg-[#0B1411]/95 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_25px_65px_rgba(0,0,0,0.3)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.7)] overflow-hidden border border-border dark:border-[#D7A33D]/30 flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-card dark:bg-[#13221C] p-5 text-foreground flex items-center justify-between shadow-sm border-b border-border dark:border-[#D7A33D]/20">
                            <div className="flex items-center gap-3.5">
                                <div className="relative">
                                    <div className="w-12 h-12 bg-gradient-to-br from-[#F5D77F] via-[#D7A33D] to-[#B88728] rounded-2xl flex items-center justify-center shadow-md">
                                        <Bot size={26} className="text-[#08110D]" />
                                    </div>
                                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-card dark:border-[#13221C] rounded-full"></span>
                                </div>
                                <div>
                                    <h2 className="text-base font-extrabold text-foreground flex-1 truncate">{t('title')}</h2>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[11px] text-gold font-bold tracking-wider uppercase">KI-Berater • {t('status')}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <button 
                                    onClick={startNewChat}
                                    title={t('newChat')}
                                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-all active:scale-95 group"
                                >
                                    <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                                </button>
                                <button 
                                    onClick={() => setIsOpen(false)}
                                    aria-label="Schließen"
                                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-grow overflow-y-auto p-5 space-y-5 bg-background/60 dark:bg-[#0B1411]/60">
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, x: msg.sender === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-auto shadow-sm ${
                                            msg.sender === 'user'
                                                ? 'bg-gold text-[#08110D]'
                                                : 'bg-card dark:bg-[#13221C] text-gold border border-border dark:border-[#D7A33D]/30'
                                        }`}>
                                            {msg.sender === 'user' ? <User size={15} /> : <Bot size={15} />}
                                        </div>
                                        <div className={`p-4 rounded-2xl text-[14px] leading-relaxed shadow-sm ${
                                            msg.sender === 'user'
                                                ? 'bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] text-[#08110D] font-bold rounded-tr-none'
                                                : 'bg-card text-foreground border border-border dark:border-[#D7A33D]/20 rounded-tl-none'
                                        }`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="flex gap-1.5 bg-card dark:bg-[#13221C] p-3.5 rounded-2xl shadow-sm border border-border dark:border-[#D7A33D]/20">
                                        <span className="w-2 h-2 bg-gold rounded-full animate-bounce"></span>
                                        <span className="w-2 h-2 bg-gold rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                        <span className="w-2 h-2 bg-gold rounded-full animate-bounce [animation-delay:0.4s]"></span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* WhatsApp CTA */}
                        {messages.length > 2 && (
                            <div className="px-5 py-2">
                                <button
                                    onClick={() => handleWhatsAppDirect()}
                                    className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebd59] text-white py-3 rounded-2xl font-bold transition-all shadow-md active:scale-[0.98]"
                                >
                                    <MessageCircle size={18} />
                                    <span>Direkt per WhatsApp anfragen</span>
                                </button>
                            </div>
                        )}

                        {/* Input Area */}
                        <div className="p-4 bg-card dark:bg-[#13221C] border-t border-border dark:border-[#D7A33D]/20">
                            <form onSubmit={handleSend} className="flex gap-2.5">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder={t('placeholder')}
                                    className="flex-grow bg-background text-[14px] text-foreground border border-border focus:border-gold rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-gold/30 transition-all placeholder:text-muted-foreground"
                                />
                                <button
                                    type="submit"
                                    disabled={!inputValue.trim() || isTyping}
                                    aria-label="Nachricht senden"
                                    className="bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 disabled:opacity-50 text-[#08110D] font-black p-3.5 rounded-2xl shadow-md transition-all active:scale-95"
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
