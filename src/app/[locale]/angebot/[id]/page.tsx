import crypto from 'crypto';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Offer from '@/models/Offer';
import ClientOfferPage from './ClientOfferPage';

export const dynamic = 'force-dynamic';

function tokensMatch(expected?: string, provided?: string): boolean {
    if (!expected || !provided) return false;
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(provided, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

export default async function PublicOfferPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string; locale: string }>;
    searchParams: Promise<{ token?: string }>;
}) {
    await dbConnect();
    const { id, locale } = await params;
    const { token } = await searchParams;

    let rawOffer: Record<string, any> | null = null;
    try {
        const doc = await Offer.findById(id).lean();
        if (doc) rawOffer = JSON.parse(JSON.stringify(doc));
    } catch {
        return notFound();
    }

    if (!rawOffer) {
        return notFound();
    }

    const canSign = tokensMatch(rawOffer.acceptToken, token);

    // Never leak secret acceptToken or internal audit metadata into client HTML
    const {
        acceptToken: _secretToken,
        acceptedIp: _ip,
        acceptedUserAgent: _ua,
        ...safeOffer
    } = rawOffer;

    return (
        <ClientOfferPage
            offer={safeOffer}
            locale={locale}
            canSign={canSign}
            signToken={canSign && token ? token : ''}
        />
    );
}
