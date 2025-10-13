import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/locale';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import AboutUs from './aboutView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// Define the type for the data fetched from Strapi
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

interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// --- Data Fetching Function ---
async function getAboutUsData(locale: Locale): Promise<AboutUsData | null> {
  const apiUrl = `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`;

  console.log('Fetching from:', `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`);

  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error(`Failed to fetch 'About Us' data for locale: ${locale}`);
      return null;
    }

    const resJson = await response.json();
    const entry = resJson.data;

    if (!entry) return null;

    return {
      id: entry.id,
      title: entry.title || '',
      metaTitle: entry.metaTitle || '',
      metaDescription: entry.metaDescription || '',
      bodyText: Array.isArray(entry.bodyText) ? entry.bodyText : [],
      coverBanner: {
        url: entry.coverBanner?.url || '',
        alternativeText: entry.coverBanner?.alternativeText || '',
      },
    };
  } catch (error) {
    console.error(`'About Us' fetch error for locale: ${locale}:`, error);
    return null;
  }
}

// --- Page Component (Server Component) ---
export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;

  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    getAboutUsData(locale),
  ]);

  // If no data is found for the about page, return a 404
  if (!aboutData) {
    console.warn(`No 'About Us' data found for locale: ${locale}. Rendering 404 page.`);
    notFound();
  }

  return (
    <AboutUs
      dictionary={dictionary}
      aboutData={aboutData}
      locale={locale}
    />
  );
}