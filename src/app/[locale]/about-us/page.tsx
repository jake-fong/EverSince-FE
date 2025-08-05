import { notFound } from 'next/navigation';
import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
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
  // The API endpoint for a single type is typically the plural name
  const apiUrl = `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error("Failed to fetch 'About Us' data.");
      return null;
    }
    const data = await response.json();
    return data.data || null; // Single types return a single data object
  } catch (error) {
    console.error("'About Us' fetch error:", error);
    return null;
  }
}

// --- Page Component (Server Component) ---
export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;

  // Fetch all necessary data in parallel
  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    getAboutUsData(locale),
  ]);

  // If no data is found for the about page, return a 404
  if (!aboutData) {
    notFound();
  }

  // Render the Client Component and pass down the server-fetched data as props
  return (
    <AboutUs
      dictionary={dictionary}
      aboutData={aboutData}
      locale={locale}
    />
  );
}
