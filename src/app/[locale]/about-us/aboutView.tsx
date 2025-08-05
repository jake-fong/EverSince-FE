'use client';

import Image from 'next/image';
import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/app/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Define the type for the data passed as a prop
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
};

interface AboutViewProps {
  aboutData: AboutUsData;
  dictionary: any; // Using a specific type is recommended
  locale: Locale;
}

export default function AboutUs({ aboutData, dictionary, locale }: AboutViewProps) {
  const { title, bodyText, coverBanner } = aboutData;
  const bannerUrl = coverBanner.url;
  const bannerAlt = coverBanner.alternativeText;

  return (
    <>
      <Nav dictionary={dictionary.navigation} currentLocale={locale} />
      <main>
        {/* Cover Banner */}
        <div className="relative w-full h-72 sm:h-96">
          <Image
            src={bannerUrl}
            alt={bannerAlt || 'About Us Banner'}
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Content Section */}
        <div className="container mx-auto px-4 py-12 sm:py-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-center mb-8">
            {title}
          </h1>
          <div className="prose lg:prose-xl max-w-4xl mx-auto">
            <BlocksRenderer content={bodyText} />
          </div>
        </div>
      </main>
      <Footer dictionary={dictionary.footer} />
    </>
  );
}
