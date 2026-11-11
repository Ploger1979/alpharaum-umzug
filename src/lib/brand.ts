export const BRAND = {
    name: 'Alpharaum',
    logoWordmark: 'ALPHARAUM',
    tagline: 'WIR SCHAFFEN RAUM FÜR NEUES',
    subtitle: 'Ihr zuverlässiger Partner für Umzüge, Entrümpelungen & Haushaltsauflösungen',
    owner: 'Mustapha Benlaaouni',
    address: {
        street: 'Zehnthofstraße 55',
        postalCode: '55252',
        city: 'Mainz-Kastel',
        regionCity: 'Wiesbaden',
        country: 'DE',
    },
    phoneDisplay: '01782722300',
    phoneIntl: '+49 178 2722300',
    phoneHref: 'tel:+491782722300',
    whatsappNumber: '491782722300',
    /**
     * Domain and email kept on existing infrastructure until new Alpharaum domain/mailboxes are provisioned.
     */
    email: 'info@zusammenumzuege.de',
    websiteDomain: 'zusammenumzuege.de',
    websiteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://zusammenumzuege.de',
    taxId: '040 805 34168',
    bank: {
        accountHolder: 'Mustapha Benlaaouni',
        bankName: 'Commerzbank AG',
        iban: 'DE25 5504 0022 0231 4730 00',
    },
    social: {
        facebook: 'https://www.facebook.com/profile.php?id=61590517277739',
        instagram: 'https://www.instagram.com/zusammen_umzuege',
        tiktok: 'https://www.tiktok.com/@zusammen_umzuege',
    },
    logos: {
        fullLight: '/brand/alpharaum-logo-light.png',
        fullDark: '/brand/alpharaum-logo-dark.png',
        compactLight: '/brand/alpharaum-compact-light.png',
        compactDark: '/brand/alpharaum-compact-dark.png',
        emblemLight: '/brand/alpharaum-emblem-light.png',
        emblemDark: '/brand/alpharaum-emblem-dark.png',
        icon: '/brand/alpharaum-icon.png',
        og: '/brand/alpharaum-og.png',
        circleLight: '/brand/alpharaum-badge-circle.png',
        circleDark: '/brand/alpharaum-badge-circle-dark.png',
        circleSvg: '/brand/alpharaum-badge-circle.svg',
    },
    colors: {
        light: {
            background: '#F6F8FB',
            card: '#FFFFFF',
            text: '#0B2742',
            gold: '#D7A33D',
            goldButtonText: '#0B2742',
        },
        dark: {
            background: '#0B1522',
            card: '#14263B',
            text: '#F1F5F9',
            gold: '#D7A33D',
            goldButtonText: '#0B2742',
        },
    },
} as const;

