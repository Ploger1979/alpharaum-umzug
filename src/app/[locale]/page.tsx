import Hero from '@/components/Hero';
import ServiceCards from '@/components/ServiceCards';
import HomeStandardAndWhy from '@/components/HomeStandardAndWhy';
import HomeProcessReviewsMapFAQ from '@/components/HomeProcessReviewsMapFAQ';
import HomeQuickQuoteSection from '@/components/HomeQuickQuoteSection';

export default function Home() {
  return (
    <>
      <Hero />
      <ServiceCards />
      <HomeStandardAndWhy />
      <HomeProcessReviewsMapFAQ />
      <HomeQuickQuoteSection />
    </>
  );
}
