'use client';

import Image from 'next/image';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/app/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Define the type for the data passed as a prop
interface ImpactData {
  id: number;
  title: string;
  metaTitle: string;
  metaDescription: string;
  bodyText: BlocksContent;
  coverBanner: {
    url: string;
    alternativeText: string;
  };
};

interface ImpactProps {
  aboutData: ImpactData;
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
  };
  locale: Locale;
}

export default function Impact({ aboutData, dictionary, locale }: ImpactProps) {
  const { title, coverBanner } = aboutData;
  const bannerUrl = coverBanner?.url;
  const bannerAlt = coverBanner?.alternativeText;

  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />
      <main>
        {/* Cover Banner with Overlayed Title */}
        {bannerUrl && (
          <div className="relative w-full h-56 md:h-64">
            <Image
              src={bannerUrl}
              alt={bannerAlt || 'Impact Banner'}
              fill
              className="object-cover"
              priority
            />
            {/* Dark Overlay for Readability */}
            <div className="absolute inset-0 bg-black/40" />
            {/* Centered Title */}
            <div className="relative h-full flex justify-center items-center px-4">
              <h1 className="text-2xl font-medium text-white text-center">
                {title}
              </h1>
            </div>
          </div>
        )}

        {/* Content Section */}
        <div className="container mx-auto px-4 py-12 sm:py-16">
          Impact Section
        </div>
      </main>
      <Footer dictionary={dictionary.footer} locale={locale} />
    </>
  );
}