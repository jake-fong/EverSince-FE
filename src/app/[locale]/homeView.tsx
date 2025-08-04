"use client";

import Link from 'next/link';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import Nav from '../components/navigation/nav';
import BannerCarousel from '../components/homepage/homeCarousel';
import HomeCurrentGrid from '../components/homepage/homeCurrentGrid';
import HomeUpcomingGrid from '../components/homepage/homeUpcomingGrid';
import HomePastGrid from '../components/homepage/homePastGrid';
import Footer from '../components/footer/footer';
import { type Dictionary } from '../lib/dictionaries';
import { type Locale } from '../lib/locale';
import { Experience } from '../core/types';

interface Banner {
  id: number;
  link: string;
  heroHeading: BlocksContent;
  heroText: BlocksContent;
  heroBanner: {
    url: string;
    alternativeText: string | null;
  };
}

export default function HomeView({ 
  banners, 
  dictionary, 
  currentLocale,
  experiences
}: { 
  banners: Banner[], 
  dictionary: Dictionary, 
  currentLocale: Locale,
  experiences: Experience[]
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize date for consistent comparisons

  // Filter for Current Experiences
  const currentExperiences = experiences.filter(exp => {
    const isSweepstakes = exp.type === 'Sweepstakes' &&
      exp.sweepstakesPricing?.startDate &&
      exp.sweepstakesPricing?.endDate &&
      new Date(exp.sweepstakesPricing.startDate) <= today &&
      new Date(exp.sweepstakesPricing.endDate) >= today;

    const isFixedPrice = exp.type === 'Fixed Price' &&
      exp.fixedPricing && exp.fixedPricing.quantity > 0;

    return isSweepstakes || isFixedPrice;
  });

  // Filter for Upcoming Experiences
  // Condition: type=Sweepstakes and startDate > today
  const upcomingExperiences = experiences.filter(exp => {
    if (exp.type !== 'Sweepstakes') {
      return false;
    }
    const hasFutureStartDate = exp.sweepstakesPricing?.startDate && new Date(exp.sweepstakesPricing.startDate) > today;
    const hasNoStartDate = !exp.sweepstakesPricing?.startDate;
    
    return hasFutureStartDate || hasNoStartDate;
  });

  // Filter for Past Experiences
  // Condition: type=Sweepstakes and endDate < today OR type=Fixed Price and quantity = 0
  const pastExperiences = experiences.filter(exp => {
    const isPastSweepstakes = exp.type === 'Sweepstakes' &&
      exp.sweepstakesPricing?.endDate &&
      new Date(exp.sweepstakesPricing.endDate) < today;

    const isSoldOutFixedPrice = exp.type === 'Fixed Price' &&
      exp.fixedPricing?.quantity === 0;

    return isPastSweepstakes || isSoldOutFixedPrice;
  });

  return (
    <main>
      <Nav dictionary={dictionary.navigation} currentLocale={currentLocale} />

      {banners.length > 0 && <BannerCarousel banners={banners} />}
      
      <div className="py-16">
        <div className="flex flex-col px-8 pb-12">
          <div className="flex flex-row w-full justify-between items-center">
            <h2 className="text-left text-base font-semibold mb-4 text-black">
              {dictionary.homepage.current_experiences_title}
            </h2>
            <Link href="/upcoming" className="text-sm underline">
              View All
            </Link>
          </div>
          <HomeCurrentGrid experiences={currentExperiences} />
        </div>
        
        <div className="flex flex-col px-8 pb-12">
          <div className="flex flex-row w-full justify-between items-center">
            <h2 className="text-left text-base font-semibold mb-4 text-black">
              {dictionary.homepage.upcoming_experiences_title}
            </h2>
            <Link href="/upcoming" className="text-sm underline">
              View All
            </Link>
          </div>
          <HomeUpcomingGrid experiences={upcomingExperiences} />
        </div>

        <div className="flex flex-col px-8">
          <div className="flex flex-row w-full justify-between items-center">
            <h2 className="text-left text-base font-semibold mb-4 text-black">
              {dictionary.homepage.past_experiences_title}
            </h2>
            <Link href="/upcoming" className="text-sm underline">
              View All
            </Link>
          </div>
          <HomePastGrid experiences={pastExperiences} />
        </div>
      </div>

      <Footer dictionary={dictionary.footer} />
    </main>
  );
}