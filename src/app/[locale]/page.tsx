import { getDictionary } from '../lib/dictionaries';
import { Locale } from '../lib/locale';
import HomeView from './homeView';

// --- Data Fetching Functions ---
const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

async function getHomeBannerData(locale: Locale) {
  const apiUrl = `${strapiUrl}/api/home-banners?populate=*&locale=${locale}`;
  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("Banner fetch error:", error);
    return [];
  }
}

// Function to fetch all experiences
async function getAllExperiences(locale: Locale) {
  const apiUrl = `${strapiUrl}/api/experiences?populate=*&locale=${locale}`;

  console.log("Fetching experience from URL:", apiUrl);

  try {
    const response = await fetch(apiUrl, { next: { revalidate: 60 } });

    if (!response.ok) {
      console.error("Failed to fetch experiences, response not OK.");
      return [];
    }
    
    const data = await response.json();

    return data.data || [];
  } catch (error) {
    console.error("Experience fetch error:", error);
    return [];
  }
}


export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  
  // Fetch all necessary data in parallel
  const [dictionary, banners, experiences] = await Promise.all([
    getDictionary(locale),
    getHomeBannerData(locale),
    getAllExperiences(locale)
  ]);

  // Pass all data down to the view component
  return <HomeView 
    banners={banners} 
    dictionary={dictionary} 
    currentLocale={locale}
    experiences={experiences} 
  />;
}
