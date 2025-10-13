import { getDictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/locale';
import AboutUs from './aboutView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

interface BlockChild {
  text: string;
  type: string;
}

interface Block {
  type: string;
  children: BlockChild[];
}

interface AboutUsData {
  id: number;
  title: string;
  metaTitle: string;
  metaDescription: string;
  bodyText: Block[];
  coverBanner: {
    url: string;
    alternativeText: string;
  };
}

// interface PageProps {
//   params: {
//     locale: Locale;
//   };
// }

// --- Data Fetching Function ---
async function getAboutUsData(locale: Locale): Promise<AboutUsData> {
  const apiUrl = `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    const json = await response.json();
    const entry = json?.data;

    return {
      id: entry?.id ?? 0,
      title: entry?.title ?? '',
      metaTitle: entry?.metaTitle ?? '',
      metaDescription: entry?.metaDescription ?? '',
      bodyText: Array.isArray(entry?.bodyText) ? entry.bodyText : [],
      coverBanner: {
        url: entry?.coverBanner?.url ?? '',
        alternativeText: entry?.coverBanner?.alternativeText ?? '',
      },
    };
  } catch (error) {
    console.error(`Error fetching About Us for locale ${locale}:`, error);
    return {
      id: 0,
      title: '',
      metaTitle: '',
      metaDescription: '',
      bodyText: [],
      coverBanner: { url: '', alternativeText: '' },
    };
  }
}

// --- Page Component ---
export default async function AboutPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;

  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    getAboutUsData(locale),
  ]);

  return <AboutUs dictionary={dictionary} aboutData={aboutData} locale={locale} />;
}
