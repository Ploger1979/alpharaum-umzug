'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function QuoteFormShort() {
    const t = useTranslations('QuoteForm');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [previewNotice, setPreviewNotice] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        const data = {
            customer: {
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                phone: formData.get('phone'),
                email: formData.get('email'),
            },
            message: formData.get('message'),
        };

        try {
            const res = await fetch('/api/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const resData = await res.json().catch(() => ({}));
            if (res.ok) {
                if (resData.preview) {
                    setPreviewNotice(
                        resData.message ||
                        'Vorschau-Modus (Demo): Test-Anfrage wurde simuliert – kein echter Versand.'
                    );
                }
                setSuccess(true);
            } else {
                alert('Fehler beim Senden. Bitte versuchen Sie es erneut.');
            }
        } catch (err) {
            console.error(err);
            alert('Fehler beim Senden.');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="bg-card p-6 rounded-xl shadow-2xl text-center py-12 border-t-4 border-gold border border-border">
                <h3 className="text-2xl font-bold text-gold mb-2">
                    {previewNotice ? 'Demo-Test erfolgreich' : t('successTitle')}
                </h3>
                <p className="text-muted-foreground">{previewNotice || t('successMsg')}</p>
            </div>
        );
    }

    return (
        <div className="bg-card p-6 rounded-xl shadow-2xl border-t-4 border-gold border border-border">
            <h3 className="text-xl font-bold text-foreground mb-1">{t('title')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('subtitle')}</p>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    <input required name="firstName" placeholder={t('firstName')} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                    <input required name="lastName" placeholder={t('lastName')} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                </div>
                <input required name="email" type="email" placeholder={t('email')} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                <input required name="phone" type="tel" placeholder={t('phone')} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground" />
                <textarea name="message" placeholder={t('message')} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent outline-none bg-navy-surface text-foreground placeholder:text-muted-foreground h-24 resize-none"></textarea>

                <button disabled={loading} type="submit" className="w-full bg-gold hover:bg-gold-hover text-gold-foreground font-bold py-3 rounded-lg transition flex justify-center items-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                    {loading ? <Loader2 className="animate-spin" /> : t('submit')}
                </button>
            </form>
        </div>
    );
}
