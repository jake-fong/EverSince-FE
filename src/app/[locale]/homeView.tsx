"use client";

import Link from 'next/link';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import { type Locale } from '@/app/lib/locale';
import { Experience } from '@/app/core/types';
import Nav from '@/app/components/navigation/nav';
import BannerCarousel from '@/app/components/homepage/homeCarousel';
import HomeCurrentGrid from '@/app/components/homepage/homeCurrentGrid';
import HomeUpcomingGrid from '@/app/components/homepage/homeUpcomingGrid';
import HomePastGrid from '@/app/components/homepage/homePastGrid';
import Footer from '@/app/components/footer/footer';

interface Banner {
  id: number;
  heroHeading: BlocksContent;
  heroText: BlocksContent;
  heroBanner: {
    url:string;
    alternativeText: string | null;
  };
  experience: {
    name: string;
    slug: string;
  }
}

// Define a specific interface for the props to ensure type safety
interface HomeViewProps {
  banners: Banner[];
  dictionary: {
    navigation: {
      experiences: string;
      sweepstakes: string;
      fixed_price: string;
      categories: string;
      locations: string;
      account: string;
      login: string;
      logout: string;
    };
    cart: {
      shopping_cart: string;
      your_cart_is_empty: string;
      apply: string;
      discount: string;
      subtotal: string;
      total: string;
      checkout: string;
    }
    footer: {
      connect_with_us: string;
      need_help: string;
      experience: string;
      experiences: string;
      sweepstakes: string;
      fixed_price: string;
      categories: string;
      locations: string;
      aboutUs: string;
      eversince: string;
      press: string;
      impact: string;
      support: string;
      privacy: string;
      termsofuse: string;
      copyright_notice: string;
    };
    homepage: {
      current_experiences_title: string;
      upcoming_experiences_title: string;
      past_experiences_title: string;
      view_all: string;
      no_current_experiences: string;
      no_upcoming_experiences: string;
      no_past_experiences: string;
      supporting_text: string;
    };
  };
  locale: Locale;
  experiences: Experience[];
}

export default function HomeView({ 
  banners, 
  dictionary, 
  locale,
  experiences
}: HomeViewProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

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

  const upcomingExperiences = experiences.filter(exp => {
    if (exp.type !== 'Sweepstakes') {
      return false;
    }
    const hasFutureStartDate = exp.sweepstakesPricing?.startDate && new Date(exp.sweepstakesPricing.startDate) > today;
    const hasNoStartDate = !exp.sweepstakesPricing?.startDate;
    
    return hasFutureStartDate || hasNoStartDate;
  });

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
      <Nav dictionary={dictionary} locale={locale} />

      {banners.length > 0 && <BannerCarousel banners={banners} locale={locale} />}
      
      <div className="py-8 md:py-16">
        <div className="flex flex-col px-4 md:px-8 pb-8 md:pb-12">
          <div className="flex flex-row w-full justify-between items-center mb-4">
            <h4 className="text-left text-lg md:text-xl font-medium text-black">
              {dictionary.homepage.current_experiences_title}
            </h4>
            <Link href={`/${locale}/experience?filter=current`} className="text-sm font-medium text-neutral-800 hover:text-neutral-600 hover:underline">
              {dictionary.homepage.view_all}
            </Link>
          </div>
          <HomeCurrentGrid 
            experiences={currentExperiences} 
            locale={locale}
            dictionary={{
              no_current_experiences: dictionary.homepage.no_current_experiences,
              supporting_text: dictionary.homepage.supporting_text,
            }} />
        </div>
        
        <div className="flex flex-col px-4 md:px-8 pb-8 md:pb-12">
          <div className="flex flex-row w-full justify-between items-center mb-4">
            <h4 className="text-left text-lg md:text-xl font-medium text-black">
              {dictionary.homepage.upcoming_experiences_title}
            </h4>
            <Link href={`/${locale}/experience?filter=upcoming`} className="text-sm font-medium text-neutral-800 hover:text-neutral-600 hover:underline">
              {dictionary.homepage.view_all}
            </Link>
          </div>
          <HomeUpcomingGrid 
            experiences={upcomingExperiences} 
            locale={locale}
            dictionary={{
              no_upcoming_experiences: dictionary.homepage.no_upcoming_experiences,
              supporting_text: dictionary.homepage.supporting_text,
            }} />
        </div>

        <div className="flex flex-col px-4 md:px-8">
          <div className="flex flex-row w-full justify-between items-center mb-4">
            <h4 className="text-left text-lg md:text-xl font-medium text-black">
              {dictionary.homepage.past_experiences_title}
            </h4>
            <Link href={`/${locale}/experience?filter=past`} className="text-sm font-medium text-neutral-800 hover:text-neutral-600 hover:underline">
              {dictionary.homepage.view_all}
            </Link>
          </div>
          <HomePastGrid 
            experiences={pastExperiences} 
            locale={locale}
            dictionary={{
              no_past_experiences: dictionary.homepage.no_past_experiences,
              supporting_text: dictionary.homepage.supporting_text,
            }} />
        </div>
      </div>

      <Footer dictionary={dictionary.footer} locale={locale} />
    </main>
  );
}