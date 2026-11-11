import { useTranslations } from 'next-intl';
import { Home, Building2, Trash2, Warehouse, Truck, Package } from 'lucide-react';

interface ServiceCardsProps {
    showHeading?: boolean;
}

export default function ServiceCards({ showHeading = true }: ServiceCardsProps) {
    const t = useTranslations('ServiceCards');

    const services = [
        { icon: Home, title: t('private'), desc: t('privateDesc') },
        { icon: Building2, title: t('office'), desc: t('officeDesc') },
        { icon: Trash2, title: t('clearance'), desc: t('clearanceDesc') },
        { icon: Warehouse, title: t('cellar'), desc: t('cellarDesc') },
        { icon: Truck, title: t('transport'), desc: t('transportDesc') },
        { icon: Package, title: t('packing'), desc: t('packingDesc') },
    ];

    return (
        <section id="services" className="py-12 transition-colors duration-300">
            <div className="container mx-auto px-4">
                {showHeading && (
                    <div className="text-center mb-16">
                        <span className="text-gold font-bold tracking-wider uppercase text-sm">{t('subtitle')}</span>
                        <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mt-2 mb-4">{t('title')}</h2>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            {t('desc')}
                        </p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {services.map((service, index) => (
                        <div key={index} className="group bg-card p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-border hover:-translate-y-1">
                            <div className="w-16 h-16 bg-navy-surface text-foreground dark:text-gold rounded-2xl flex items-center justify-center mb-6 group-hover:bg-gold group-hover:text-gold-foreground transition-all duration-300 shadow-sm group-hover:shadow-lg group-hover:scale-110">
                                <service.icon size={32} strokeWidth={1.5} />
                            </div>
                            <h3 className="text-xl font-bold text-foreground mb-3">{service.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">{service.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
