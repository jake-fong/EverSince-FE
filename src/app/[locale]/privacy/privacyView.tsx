'use client';

import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/app/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Type for the data passed as a prop
interface PrivacyData {
  id: number;
	title: string;
	metaTitle: string;
	metaDescription: string;
	bodyText: BlocksContent;
};

interface PrivacyViewProps {
  privacyData: PrivacyData;
  dictionary: any; // Using a specific type is recommended
  locale: Locale;
}

export default function Privacy({ privacyData, dictionary, locale }: PrivacyViewProps) {
  const { title, bodyText } = privacyData;

  return (
    <>
      <Nav dictionary={dictionary.navigation} currentLocale={locale} />
      <main>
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
