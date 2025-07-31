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

interface Experience {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  experienceImage: {
    url: string;
    alternativeText: string | null;
  }[];
  luminary: {
    luminaryName: string;
  } | null;
  charity: {
    charityName: string;
  } | null;
  createdAt: string;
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
          <HomeCurrentGrid experiences={experiences} />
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
          <HomeUpcomingGrid experiences={experiences} />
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
          <HomePastGrid experiences={experiences} />
        </div>
      </div>

      <Footer dictionary={dictionary.footer} />
    </main>
  );
}
