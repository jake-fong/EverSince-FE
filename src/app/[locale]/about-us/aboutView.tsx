'use client';

import Image from 'next/image';
import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Type for About Us data prop
interface AboutUsData {
  id: number;
  title: string;
  metaTitle: string;
  metaDescription: string;
  bodyText: BlocksContent;
  coverBanner: {
    url: string;
    alternativeText: string;
  };
}

interface AboutUsViewProps {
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

export default function AboutUsView({ aboutData, dictionary, locale }: AboutUsViewProps) {
  const { title, bodyText, coverBanner } = aboutData;

  const bannerUrl = coverBanner?.url;
  const bannerAlt = coverBanner?.alternativeText ?? 'About Us Banner';

  // Safe dictionary defaults
  const safeDictionary = {
    navigation: dictionary?.navigation ?? {
      experiences: '',
      sweepstakes: '',
      fixed_price: '',
      categories: '',
      locations: '',
      account: '',
      login: '',
      logout: '',
    },
    cart: dictionary?.cart ?? {
      shopping_cart: '',
      your_cart_is_empty: '',
      apply: '',
      discount: '',
      subtotal: '',
      total: '',
      checkout: '',
    },
    footer: dictionary?.footer ?? {
      connect_with_us: '',
      need_help: '',
      experience: '',
      experiences: '',
      sweepstakes: '',
      fixed_price: '',
      categories: '',
      locations: '',
      aboutUs: '',
      eversince: '',
      press: '',
      impact: '',
      support: '',
      privacy: '',
      termsofuse: '',
      copyright_notice: '',
    },
  };

  return (
    <>
      <Nav dictionary={safeDictionary} locale={locale} />
      <main>
        {/* Cover Banner */}
        {bannerUrl && (
          <div className="relative w-full h-56 md:h-64">
            <Image src={bannerUrl} alt={bannerAlt} fill className="object-cover" priority />
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative h-full flex justify-center items-center px-4">
              <h1 className="text-2xl font-medium text-white text-center">{title}</h1>
            </div>
          </div>
        )}

        {/* Content Section */}
        <div className="container mx-auto px-4 py-12 sm:py-16">
          <div className="prose lg:prose-xl max-w-4xl text-sm font-medium mx-auto">
            {Array.isArray(bodyText) && bodyText.length > 0 ? (
              <BlocksRenderer content={bodyText} />
            ) : (
              <p>No content available.</p>
            )}
          </div>
        </div>
      </main>
      <Footer dictionary={safeDictionary.footer} locale={locale} />
    </>
  );
}
