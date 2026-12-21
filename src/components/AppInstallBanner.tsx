'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Download, X, Share2, PlusSquare, Sparkles, Compass, MoreVertical } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type PlatformType = 'ios' | 'android' | 'desktop';

export default function AppInstallBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [platform, setPlatform] = useState<PlatformType>('desktop');
    const [isInAppBrowser, setIsInAppBrowser] = useState(false);
    const [showManualGuide, setShowManualGuide] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        const handleMobileMenuToggle = (e: Event) => {
            const customEvent = e as CustomEvent<{ open: boolean }>;
            setMobileMenuOpen(Boolean(customEvent.detail?.open));
        };
        window.addEventListener('mobile-menu-toggle', handleMobileMenuToggle);
        return () => window.removeEventListener('mobile-menu-toggle', handleMobileMenuToggle);
    }, []);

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

        // 3. Detect platform & in-app browsers (WhatsApp, Instagram, Facebook, Chrome iOS, etc.)
        const ua = window.navigator.userAgent.toLowerCase();
        const isAppleDevice =
            /iphone|ipad|ipod/.test(ua) ||
            (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
        const isAndroidDevice = /android/.test(ua);

        const detectedPlatform: PlatformType = isAppleDevice
            ? 'ios'
            : isAndroidDevice
                ? 'android'
                : 'desktop';
        setPlatform(detectedPlatform);

        const inApp =
            /whatsapp|fban|fbav|instagram|line|snapchat|wv\)/.test(ua) ||
            (isAppleDevice && (/crios|fxios|edgios/.test(ua) || !/safari/.test(ua)));
        setIsInAppBrowser(inApp);

        // 4. Capture native beforeinstallprompt (Android Chrome/Edge & Desktop Chrome/Edge)
        let promptTimer: ReturnType<typeof setTimeout> | null = null;
        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
            promptTimer = setTimeout(() => setIsVisible(true), 2200);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        // 5. Fallback for ALL mobile devices (iPhone/iPad & Android in-app browsers / Firefox)
        //    so the install banner ALWAYS appears reliably on mobile even when beforeinstallprompt doesn't fire.
        const mobileFallbackTimer = setTimeout(() => {
            if (isAppleDevice || isAndroidDevice) {
                setIsVisible(true);
            }
        }, 2500);

        const handleAppInstalled = () => {
            setIsVisible(false);
            setIsInstalled(true);
            setDeferredPrompt(null);
        };

        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
            if (promptTimer) clearTimeout(promptTimer);
            clearTimeout(mobileFallbackTimer);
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
                setShowManualGuide(true);
            }
        } else {
            setShowManualGuide((prev) => !prev);
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
        setShowManualGuide(false);
        try {
            localStorage.setItem('alpharaum_app_banner_dismissed', Date.now().toString());
        } catch {
            // ignore
        }
    };

    if (!isVisible || isInstalled || mobileMenuOpen) {
        return null;
    }

    return (
        <aside
            aria-label="App-Installation"
            className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-16 left-1/2 -translate-x-1/2 w-[calc(100vw-1.5rem)] sm:w-[470px] max-w-lg z-50 animate-fade-in-up print:hidden"
        >
            <div className="relative overflow-hidden rounded-3xl bg-white/95 dark:bg-[#13221C]/95 backdrop-blur-2xl border border-[#D4AF37]/35 dark:border-gold/35 shadow-[0_20px_60px_rgba(0,0,0,0.22)] dark:shadow-[0_25px_65px_rgba(0,0,0,0.75)] p-4 sm:p-5 text-foreground transition-all duration-300">
                {/* Decorative Top Accent Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D7A33D] via-[#F5D77F] to-[#D7A33D]" />

                {/* Close Button */}
                <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Schließen"
                    className="absolute top-3 right-3 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="flex items-start gap-3.5 pr-6">
                    {/* App Icon (Theme-Adaptive) */}
                    <div className="relative shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shadow-md border border-border/50">
                        <Image
                            src="/brand/app-icon-dunkle-minze.png"
                            alt="Alpharaum App Icon"
                            fill
                            sizes="56px"
                            className="object-cover dark:hidden"
                        />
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
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className="font-extrabold text-sm sm:text-base tracking-tight text-foreground">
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

                {/* Manual Installation Guide (iOS Safari / In-App Browser / Android Fallback) */}
                {showManualGuide && (
                    <div className="mt-3.5 pt-3 border-t border-border/60 bg-muted/60 dark:bg-black/35 rounded-2xl p-3 text-xs leading-relaxed animate-fade-in">
                        {platform === 'ios' ? (
                            <>
                                <p className="font-bold text-foreground mb-1.5">
                                    So installieren Sie die App auf Ihrem iPhone / iPad:
                                </p>
                                <ol className="space-y-1.5 text-muted-foreground list-none pl-0">
                                    {isInAppBrowser && (
                                        <li className="flex items-start gap-2 text-foreground font-medium">
                                            <span className="font-bold text-gold">0.</span>
                                            <span>
                                                Falls Sie aus WhatsApp/Instagram kommen: Tippen Sie unten rechts auf das{' '}
                                                <strong className="inline-flex items-center gap-1">
                                                    <Compass className="w-3.5 h-3.5 text-gold inline" /> Safari-Symbol
                                                </strong>
                                                .
                                            </span>
                                        </li>
                                    )}
                                    <li className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-foreground">1.</span>
                                        <span>Tippen Sie unten auf das Teilen-Symbol</span>
                                        <Share2 className="w-3.5 h-3.5 text-gold inline shrink-0" />
                                    </li>
                                    <li className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-foreground">2.</span>
                                        <span>Wählen Sie</span>
                                        <span className="font-semibold text-foreground bg-card px-1.5 py-0.5 rounded border border-border inline-flex items-center gap-1">
                                            <PlusSquare className="w-3 h-3 text-[#D7A33D]" /> Zum Home-Bildschirm
                                        </span>
                                    </li>
                                </ol>
                            </>
                        ) : (
                            <>
                                <p className="font-bold text-foreground mb-1.5">
                                    So installieren Sie die App auf Ihrem Android-Gerät:
                                </p>
                                <ol className="space-y-1.5 text-muted-foreground list-none pl-0">
                                    <li className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-foreground">1.</span>
                                        <span>Tippen Sie oben rechts auf das Browser-Menü</span>
                                        <MoreVertical className="w-3.5 h-3.5 text-gold inline shrink-0" />
                                    </li>
                                    <li className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-foreground">2.</span>
                                        <span>Wählen Sie</span>
                                        <span className="font-semibold text-foreground bg-card px-1.5 py-0.5 rounded border border-border inline-flex items-center gap-1">
                                            <PlusSquare className="w-3 h-3 text-[#D7A33D]" /> App installieren / Zum Startbildschirm
                                        </span>
                                    </li>
                                </ol>
                            </>
                        )}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="mt-3.5 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={handleDismiss}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                        Später
                    </button>
                    <button
                        type="button"
                        onClick={handleInstallClick}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-[#08110D] bg-gradient-to-r from-[#F5D77F] via-[#D7A33D] to-[#F5D77F] hover:brightness-105 active:scale-[0.98] shadow-md shadow-[#D7A33D]/25 transition-all duration-200"
                    >
                        <Download className="w-3.5 h-3.5" />
                        {showManualGuide ? 'Anleitung ausblenden' : 'App jetzt installieren'}
                    </button>
                </div>
            </div>
        </aside>
    );
}
