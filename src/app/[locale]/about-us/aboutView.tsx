'use client';

import Image from 'next/image';
import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// --- TypeScript Interfaces for Strapi v5 Data ---
interface Media {
  url: string;
  alternativeText: string;
}

interface AboutUsData {
  title: string;
  coverBanner: Media | null;
  metaTitle: string;
  metaDescription: string;
  bodyText: BlocksContent | null;
};

// --- THIS IS THE FIX ---
// This interface now precisely matches the dictionary structure
// expected by the Nav and Footer components.
interface AboutViewProps {
  aboutData: AboutUsData;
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
    };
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

export default function AboutUsView({ aboutData, dictionary, locale }: AboutViewProps) {
  if (!aboutData) {
    return null;
  }

  const { title, bodyText, coverBanner } = aboutData;

  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />
      <main>
        {coverBanner?.url && (
          <div className="relative w-full h-56 md:h-64">
            <Image
              src={coverBanner.url}
              alt={coverBanner.alternativeText || 'About Us Banner'}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative h-full flex justify-center items-center px-4">
              <h1 className="text-2xl font-medium text-white text-center">
                {title || ''}
              </h1>
            </div>
          </div>
        )}

        <div className="container mx-auto px-4 py-12 sm:py-16">
          <div className="prose lg:prose-xl max-w-4xl text-sm font-medium mx-auto">
            {Array.isArray(bodyText) && bodyText.length > 0 && (
              <BlocksRenderer content={bodyText} />
            )}
          </div>
        </div>
      </main>
      <Footer dictionary={dictionary.footer} locale={locale} />
    </>
  );
}