'use client';

import Image from 'next/image';
import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Type for About Us data prop
export interface AboutUsData {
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

// Props for AboutUsView component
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

  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />

      <main>
        {/* Cover Banner */}
        {bannerUrl && (
          <div className="relative w-full h-56 md:h-64">
            <Image
              src={bannerUrl}
              alt={bannerAlt}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative h-full flex justify-center items-center px-4">
              <h1 className="text-2xl font-medium text-white text-center">{title}</h1>
            </div>
          </div>
        )}

        {/* Content Section */}
        <div className="container mx-auto max-w-4xl px-4 py-12 sm:py-16">
          <h1 className="sr-only">{title}</h1>
          <div className="prose lg:prose-xl max-w-4xl text-sm font-medium mx-auto">
            {Array.isArray(bodyText) && bodyText.length > 0 ? (
              <BlocksRenderer content={bodyText} />
            ) : (
              <p>No content available.</p>
            )}
          </div>
        </div>
      </main>

      <Footer dictionary={dictionary.footer} locale={locale} />
    </>
  );
}
