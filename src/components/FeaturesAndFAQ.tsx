import { useTranslations } from 'next-intl';
import { CheckCircle2, HelpCircle } from 'lucide-react';

export default function FeaturesAndFAQ() {
    const tFeatures = useTranslations('Features');
    const tFAQ = useTranslations('FAQ');

    const features = [
        { title: tFeatures('fixedPrice'), desc: tFeatures('fixedPriceDesc') },
        { title: tFeatures('transparency'), desc: tFeatures('transparencyDesc') },
        { title: tFeatures('insurance'), desc: tFeatures('insuranceDesc') },
        { title: tFeatures('team'), desc: tFeatures('teamDesc') },
    ];

    const faqs = [
        { q: tFAQ('q2'), a: tFAQ('a2') },
        { q: tFAQ('q3'), a: tFAQ('a3') },
        { q: tFAQ('q4'), a: tFAQ('a4') },
    ];

    return (
        <section className="py-24 bg-background transition-colors duration-300">
            {/* Features */}
            <div className="container mx-auto px-4 mb-24">
                <div className="text-center mb-16">
                    <span className="text-gold font-bold text-sm uppercase tracking-wide">{tFeatures('title')}</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mt-2">{tFeatures('subtitle')}</h2>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((f, i) => (
                        <div key={i} className="text-center p-8 bg-card rounded-2xl border border-border hover:border-gold/50 shadow-sm hover:shadow-lg transition-all duration-300">
                            <div className="mx-auto w-14 h-14 bg-navy-surface text-gold rounded-full flex items-center justify-center mb-6 shadow-sm border border-border">
                                <CheckCircle2 size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-foreground mb-3">{f.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* FAQ */}
            <div className="container mx-auto px-4 max-w-3xl">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-foreground mb-4">{tFAQ('title')}</h2>
                    <p className="text-muted-foreground">{tFAQ('subtitle')}</p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, i) => (
                        <div key={i} className="bg-card border border-border rounded-xl p-6 hover:border-gold/60 transition-colors shadow-sm">
                            <h4 className="text-lg font-bold text-foreground mb-2 flex items-start gap-3">
                                <HelpCircle className="text-gold flex-shrink-0 mt-1" size={20} />
                                {faq.q}
                            </h4>
                            <p className="text-muted-foreground pl-8">{faq.a}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
