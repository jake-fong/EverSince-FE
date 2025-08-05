import { notFound } from 'next/navigation';
import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import PrivacyView from './privacyView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// Type for the Privacy data from Strapi
interface PrivacyData {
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
async function getPrivacyData(locale: Locale): Promise<PrivacyData | null> {
  const apiUrl = `${strapiUrl}/api/privacy?locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) {
      console.error("Failed to fetch 'Privacy' data.");
      return null;
    }
    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error("'Privacy' fetch error:", error);
    return null;
  }
}

// --- Page Component (Server Component) ---
export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;

  const [dictionary, privacyData] = await Promise.all([
    getDictionary(locale),
    getPrivacyData(locale),
  ]);

  if (!privacyData) {
    notFound();
  }

  return (
    <PrivacyView
      dictionary={dictionary}
      privacyData={privacyData}
      locale={locale}
    />
  );
}
