'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { SocialLinks } from './SocialLinks';
import { BRAND } from '@/lib/brand';

export default function Footer() {
    return (
        <footer className="print:hidden bg-[#062118] dark:bg-[#06110D] text-[#F5F8F6] border-t border-[#D4AF37]/20 pt-16 pb-28 sm:pb-12 transition-all duration-300">
            <div className="container max-w-[1440px] mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
                    {/* Col 1: Brand & Social */}
                    <div className="space-y-5">
                        <Link href="/de" className="inline-block group" aria-label={BRAND.name}>
                            <Image
                                src={BRAND.logos.compactDark}
                                alt={`${BRAND.name} – ${BRAND.tagline}`}
                                width={185}
                                height={56}
                                className="h-12 sm:h-14 w-auto transition-transform duration-200 group-hover:scale-[1.02]"
                            />
                        </Link>
                        <p className="text-[#A1B8AD] text-sm leading-relaxed">
                            Wir schaffen Raum für Neues – mit Festpreis, eigenem Team und Terminen, die eingehalten werden. Zuhause in Mainz-Kastel, im Einsatz im gesamten Rhein-Main-Gebiet und bundesweit.
                        </p>
                        <SocialLinks variant="footer" onDarkSurface />
                    </div>

                    {/* Col 2: Leistungen */}
                    <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E5B842] mb-5">
                            Leistungen
                        </h4>
                        <ul className="space-y-2.5 text-sm text-[#C7D7CF]">
                            <li><Link href="/de/services#umzuege" className="hover:text-[#F5D77F] transition-colors">Privatumzug</Link></li>
                            <li><Link href="/de/services#firmenumzug" className="hover:text-[#F5D77F] transition-colors">Firmenumzug</Link></li>
                            <li><Link href="/de/services#entruempelung" className="hover:text-[#F5D77F] transition-colors">Entrümpelung</Link></li>
                            <li><Link href="/de/services#haushaltsaufloesung" className="hover:text-[#F5D77F] transition-colors">Haushaltsauflösung</Link></li>
                            <li><Link href="/de/services#moebeltransport" className="hover:text-[#F5D77F] transition-colors">Möbeltransport</Link></li>
                            <li><Link href="/de/services#packservice" className="hover:text-[#F5D77F] transition-colors">Packservice</Link></li>
                        </ul>
                    </div>

                    {/* Col 3: Unternehmen */}
                    <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E5B842] mb-5">
                            Unternehmen
                        </h4>
                        <ul className="space-y-2.5 text-sm text-[#C7D7CF]">
                            <li><Link href="/de/ueber-uns" className="hover:text-[#F5D77F] transition-colors">Über uns</Link></li>
                            <li><Link href="/de#ablauf" className="hover:text-[#F5D77F] transition-colors">Ablauf</Link></li>
                            <li><Link href="/de#bewertungen" className="hover:text-[#F5D77F] transition-colors">Bewertungen</Link></li>
                            <li><Link href="/de#einsatzgebiet" className="hover:text-[#F5D77F] transition-colors">Einsatzgebiet</Link></li>
                            <li><Link href="/de#faq" className="hover:text-[#F5D77F] transition-colors">Häufige Fragen</Link></li>
                            <li><Link href="/de/angebot" className="hover:text-[#F5D77F] transition-colors">Angebot anfordern</Link></li>
                        </ul>
                    </div>

                    {/* Col 4: Kontakt */}
                    <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E5B842] mb-5">
                            Kontakt
                        </h4>
                        <ul className="space-y-3.5 text-sm text-[#C7D7CF]">
                            <li className="flex items-start gap-2.5">
                                <MapPin className="w-4 h-4 text-[#E5B842] shrink-0 mt-0.5" />
                                <span>
                                    {BRAND.address.street}
                                    <br />
                                    {BRAND.address.postalCode} {BRAND.address.city}
                                </span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Phone className="w-4 h-4 text-[#E5B842] shrink-0" />
                                <a href={BRAND.phoneHref} className="hover:text-[#F5D77F] transition-colors font-semibold text-white">
                                    0178 2722300
                                </a>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Mail className="w-4 h-4 text-[#E5B842] shrink-0" />
                                <a href={`mailto:${BRAND.email}`} className="hover:text-[#F5D77F] transition-colors break-all">
                                    {BRAND.email}
                                </a>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Clock className="w-4 h-4 text-[#E5B842] shrink-0 mt-0.5" />
                                <span>
                                    Mo–Sa 08:00–20:00 Uhr
                                    <br />
                                    <span className="text-xs text-[#A1B8AD]">Notdienst nach Absprache</span>
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Legal & Copyright Bar */}
                <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8FA79B]">
                    <p>© 2025 – {new Date().getFullYear()} {BRAND.name} Umzug · Alle Rechte vorbehalten.</p>
                    <div className="flex flex-wrap items-center justify-center gap-5">
                        <Link href="/de/impressum" className="hover:text-[#F5D77F] transition-colors">Impressum</Link>
                        <Link href="/de/datenschutz" className="hover:text-[#F5D77F] transition-colors">Datenschutz</Link>
                        <Link href="/de/agb" className="hover:text-[#F5D77F] transition-colors">AGB</Link>
                        <Link href="/de/widerruf" className="hover:text-[#F5D77F] transition-colors">Widerruf</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
