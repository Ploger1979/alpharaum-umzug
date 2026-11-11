import QuoteFormFull from '@/components/QuoteFormFull';
import { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
    title: `Angebot anfordern | ${BRAND.name}`,
    description: `Fordern Sie jetzt Ihr unverbindliches Umzugsangebot bei ${BRAND.name} an. Kostenlos und schnell.`,
};

export default function AngebotPage() {
    const t = useTranslations('OfferPage');

    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">{t('title')}</h1>
                        <p className="text-lg text-muted-foreground">
                            {t('desc')}
                        </p>
                    </div>
                    <QuoteFormFull />
                </div>
            </main>
        </div>
    );
}
