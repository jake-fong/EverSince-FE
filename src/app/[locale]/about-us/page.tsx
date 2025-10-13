import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/locale';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import AboutUsView from './aboutView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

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
// The 'params' object is passed directly, it is not a Promise.
interface PageProps {
  params: {
    locale: Locale;
  };
}

// --- Data Fetching Function for Strapi v5 ---
async function getAboutUsData(locale: Locale): Promise<AboutUsData | null> {
  const apiUrl = `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error(`Failed to fetch 'About Us' data for locale: ${locale}, Status: ${response.status}`);
      return null;
    }
    const data: AboutUsData = await response.json();
    return data || null;
  } catch (error) {
    console.error(`'About Us' fetch error for locale: ${locale}:`, error);
    return null;
  }
}

// --- Page Component (Server Component) ---
export default async function AboutPage({ params }: PageProps) {
  // --- THIS IS THE FIX ---
  // We access 'locale' directly from the params object without 'await'.
  const { locale } = params;

  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    getAboutUsData(locale),
  ]);

  if (!aboutData) {
    notFound();
  }

  return (
    <AboutUsView
      dictionary={dictionary}
      aboutData={aboutData}
      locale={locale}
    />
  );
}