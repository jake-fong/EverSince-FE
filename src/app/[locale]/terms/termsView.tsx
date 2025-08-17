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

export default function TermsOfUseView({ termsData, dictionary, locale }: TermsOfUseViewProps) {
  const { title, bodyText } = termsData;

  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />
      <main>
        {/* Content Section */}
        <div className="container mx-auto max-w-4xl px-4 py-12 sm:py-16">
          <h1 className="text-2xl text-neutral-800 font-medium text-left mb-6 pb-4 border-b border-neutral-300">
            {title}
          </h1>
          <div className="prose lg:prose-xl text-sm text-800 font-medium max-w-none">
            <BlocksRenderer content={bodyText} />
          </div>
        </div>
      </main>
      <Footer dictionary={dictionary.footer} locale={locale} />
    </>
  );
}