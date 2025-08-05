import { notFound } from 'next/navigation';
import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import Impact from './impactView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// Define the type for the data fetched from Strapi
interface ImpactData {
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
async function getPressData(locale: Locale): Promise<ImpactData | null> {
  // The API endpoint for a single type is typically the plural name
  const apiUrl = `${strapiUrl}/api/impact?populate=coverBanner&locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error("Failed to fetch 'Impact' data.");
      return null;
    }
    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error("'Impact' fetch error:", error);
    return null;
  }
}

// --- Page Component (Server Component) ---
export default async function ImpactPage({ params }: PageProps) {
  const { locale } = await params;

  // Fetch all necessary data in parallel
  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    getPressData(locale),
  ]);

  // If no data is found for the about page, return a 404
  if (!aboutData) {
    notFound();
  }

  // Render the Client Component and pass down the server-fetched data as props
  return (
    <Impact
      dictionary={dictionary}
      aboutData={aboutData}
      locale={locale}
    />
  );
}
