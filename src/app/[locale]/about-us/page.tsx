import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/locale';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import AboutUsView from './aboutView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// --- Type for About Us data from Strapi ---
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
}

// --- PageProps interface exactly like Privacy page ---
interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// --- Data Fetching Function ---
async function getAboutUsData(locale: Locale): Promise<AboutUsData | null> {
  const apiUrl = `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error(`Failed to fetch About Us for locale: ${locale}`);
      return null;
    }

    const json = await response.json();
    const entry = json?.data;

    if (!entry) return null;

    return {
      id: entry.id,
      title: entry.title,
      metaTitle: entry.metaTitle,
      metaDescription: entry.metaDescription,
      bodyText: Array.isArray(entry.bodyText) ? entry.bodyText : [],
      coverBanner: {
        url: entry.coverBanner?.url ?? '',
        alternativeText: entry.coverBanner?.alternativeText ?? '',
      },
    };
  } catch (error) {
    console.error(`About Us fetch error for locale ${locale}:`, error);
    return null;
  }
}

// --- Page Component (identical to Privacy page) ---
export default async function AboutUsPage({ params }: PageProps) {
  const { locale } = await params;

  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    getAboutUsData(locale),
  ]);

  if (!aboutData) {
  console.warn(`About Us data is null for locale: ${locale}`);
  return (
    <div className="container mx-auto px-4 py-12">
      <p>About Us content is not available at the moment.</p>
    </div>
  );
}

  return (
    <AboutUsView
      dictionary={dictionary}
      aboutData={aboutData}
      locale={locale}
    />
  );
}
