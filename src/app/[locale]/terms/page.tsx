import { notFound } from 'next/navigation';
import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import TermsOfUseView from './termsView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// Type for the Terms of Use data from Strapi
interface TermsOfUseData {
  id: number;
	title: string;
	metaTitle: string;
	metaDescription: string;
	bodyText: BlocksContent;
};


interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// --- Data Fetching Function ---
async function getTermsOfUseData(locale: Locale): Promise<TermsOfUseData | null> {
  const apiUrl = `${strapiUrl}/api/terms-of-use?locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error("Failed to fetch 'Terms of Use' data.");
      return null;
    }
    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error("'Terms of Use' fetch error:", error);
    return null;
  }
}

// --- Page Component (Server Component) ---
export default async function TermsOfUsePage({ params }: PageProps) {
  const { locale } = await params;

  const [dictionary, termsData] = await Promise.all([
    getDictionary(locale),
    getTermsOfUseData(locale),
  ]);

  if (!termsData) {
    notFound();
  }

  return (
    <TermsOfUseView
      dictionary={dictionary}
      termsData={termsData}
      locale={locale}
    />
  );
}
