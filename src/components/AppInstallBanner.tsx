'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Download, X, Share2, PlusSquare, Sparkles } from 'lucide-react';
import { BRAND } from '@/lib/brand';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function AppInstallBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [showIOSGuide, setShowIOSGuide] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        // 1. Check if already installed (standalone mode)
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as unknown as { standalone?: boolean }).standalone === true;

        if (isStandalone) {
            setIsInstalled(true);
            return;
        }

        // 2. Check if previously dismissed within 7 days
        try {
            const dismissedAt = localStorage.getItem('alpharaum_app_banner_dismissed');
            if (dismissedAt) {
                const daysDiff = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60 * 24);
                if (daysDiff < 7) {
                    return;
                }
            }
        } catch {
            // localStorage unavailable
        }

        // 3. Detect iOS Safari
        const userAgent = window.navigator.userAgent.toLowerCase();
        const isAppleDevice = /iphone|ipad|ipod/.test(userAgent);
        const isSafari = /safari/.test(userAgent) && !/chrome|crios|fxios/.test(userAgent);
        if (isAppleDevice) {
            setIsIOS(true);
        }

        // 4. Capture native beforeinstallprompt (Android / Chrome / Edge)
        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
            // Show after a gentle 3-second delay on page load
            setTimeout(() => setIsVisible(true), 3000);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        // For iOS or browsers that don't fire beforeinstallprompt, still display after delay
        const timer = setTimeout(() => {
            if (isAppleDevice && isSafari) {
                setIsVisible(true);
            }
        }, 3500);

        // Detect successful install
        window.addEventListener('appinstalled', () => {
            setIsVisible(false);
            setIsInstalled(true);
            setDeferredPrompt(null);
        });

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            clearTimeout(timer);
        };
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            try {
                await deferredPrompt.prompt();
                const choice = await deferredPrompt.userChoice;
                if (choice.outcome === 'accepted') {
                    setIsVisible(false);
                }
                setDeferredPrompt(null);
            } catch (err) {
                console.error('[PWA Install Error]:', err);
            }
        } else if (isIOS) {
            setShowIOSGuide(true);
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
        setShowIOSGuide(false);
        try {
            localStorage.setItem('alpharaum_app_banner_dismissed', Date.now().toString());
        } catch {
            // ignore
        }
    };

    if (!isVisible || isInstalled) {
        return null;
    }

    return (
        <aside
            aria-label="App-Installation"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92vw] sm:w-[470px] max-w-lg z-40 animate-fade-in-up print:hidden"
        >
            <div className="relative overflow-hidden rounded-3xl bg-white/85 dark:bg-[#25201A]/90 backdrop-blur-2xl border border-white/60 dark:border-[#D7A33D]/35 shadow-[0_20px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.7)] p-4 sm:p-5 text-foreground transition-all duration-300">
                {/* Decorative Top Accent Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D7A33D] via-[#F5D77F] to-[#D7A33D]" />

                {/* Close Button */}
                <button
                    onClick={handleDismiss}
                    aria-label="Schließen"
                    className="absolute top-3 right-3 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="flex items-start gap-3.5 pr-6">
                    {/* App Icon (Theme-Adaptive: dunkle-Minze in Light Mode, dunkle-Sand in Dark Mode) */}
                    <div className="relative shrink-0 w-14 h-14 rounded-2xl overflow-hidden shadow-md">
                        {/* Light Mode: dunkle-Minze */}
                        <Image
                            src="/brand/app-icon-dunkle-minze.png"
                            alt="Alpharaum App Icon"
                            fill
                            sizes="56px"
                            className="object-cover dark:hidden"
                        />
                        {/* Dark Mode: dunkle-Sand */}
                        <Image
                            src="/brand/app-icon-dunkle-sand.png"
                            alt="Alpharaum App Icon"
                            fill
                            sizes="56px"
                            className="object-cover hidden dark:block"
                        />
                    </div>

                    {/* App Information */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                            <span className="font-extrabold text-base tracking-tight text-foreground">
                                Alpharaum Umzug App
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/30">
                                <Sparkles className="w-2.5 h-2.5" /> PWA
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-snug">
                            Schneller Zugriff, Sofort-Angebot in 2 Min. &amp; direkter Umzugs-Service.
                        </p>
                    </div>
                </div>

                {/* iOS Installation Instruction Guide */}
                {showIOSGuide && (
                    <div className="mt-3.5 pt-3 border-t border-border/60 bg-card/60 dark:bg-black/40 rounded-2xl p-3 text-xs leading-relaxed animate-fade-in">
                        <p className="font-bold text-foreground mb-1.5">
                            So installieren Sie die App auf Ihrem iPhone / iPad:
                        </p>
                        <ol className="space-y-1.5 text-muted-foreground list-none pl-0">
                            <li className="flex items-center gap-2">
                                <span className="font-bold text-foreground">1.</span>
                                <span>Tippen Sie unten auf das Teilen-Symbol</span>
                                <Share2 className="w-3.5 h-3.5 text-gold inline shrink-0" />
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="font-bold text-foreground">2.</span>
                                <span>Wählen Sie</span>
                                <span className="font-semibold text-foreground bg-white dark:bg-white/10 px-1.5 py-0.5 rounded border border-border flex items-center gap-1">
                                    <PlusSquare className="w-3 h-3 text-[#D7A33D]" /> Zum Home-Bildschirm
                                </span>
                            </li>
                        </ol>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="mt-4 flex items-center justify-end gap-2.5">
                    <button
                        onClick={handleDismiss}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                        Später
                    </button>
                    <button
                        onClick={handleInstallClick}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-[#25201A] bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 active:scale-[0.98] shadow-md shadow-[#D7A33D]/25 transition-all duration-200"
                    >
                        <Download className="w-3.5 h-3.5" />
                        App jetzt installieren
                    </button>
                </div>
            </div>
        </aside>
    );
}

