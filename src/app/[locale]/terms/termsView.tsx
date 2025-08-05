'use client';

import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import { Locale } from '@/app/lib/locale';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Type for the data passed as a prop
interface TermsOfUseData {
  id: number;
	title: string;
	metaTitle: string;
	metaDescription: string;
	bodyText: BlocksContent;
};

interface TermsOfUseViewProps {
  termsData: TermsOfUseData;
  dictionary: any; // Using a specific type is recommended
  locale: Locale;
}

export default function TermsOfUseView({ termsData, dictionary, locale }: TermsOfUseViewProps) {
  const { title, bodyText } = termsData;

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
