import { notFound } from 'next/navigation';
import { getDictionary } from '../../../../lib/dictionaries';
import { Locale } from '../../../../lib/locale';
import { Experience } from '@/app/core/types';
import ExperienceView from './experienceView'; // Corrected: Import ExperienceView

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

interface PageProps {
  params: Promise<{
    slug: string;
    locale: Locale;
  }>;
}

// --- Data Fetching Functions (These are Server Functions) ---
async function getExperience(slug: string, locale: Locale): Promise<Experience | null> {
  const refinedApiUrl = `${strapiUrl}/api/experiences?filters[slug][$eq]=${slug}&locale=${locale}&populate[experienceImage]=true&populate[luminary][populate][luminaryProfilePic]=true&populate[charity][populate][charityProfilePic]=true&populate[sweepstakesPricing]=true&populate[fixedPricing]=true&populate[winner][populate][users_permissions_users]=true&populate[winner][populate][winnerImages]=true&populate[landingPage][populate][landingImage]=true&populate[landingHero][populate][landingHeroImage]=true`;
  try {
    const response = await fetch(refinedApiUrl, { next: { revalidate: 60 } });
    if (!response.ok) return null;
    
    const data = await response.json();
    if (data.data && data.data.length > 0) {
      return data.data[0];
    }
    
    return null;
  } catch (error) {
    console.error("Experience fetch error:", error);
    return null;
  }
}

// --- Static Site Generation (Must be in a Server Component) ---
export async function generateStaticParams() {
  const apiUrl = `${strapiUrl}/api/experiences?fields[0]=slug&fields[1]=locale`;
  try {
    const response = await fetch(apiUrl);
    const { data } = await response.json();

    // Add a check to ensure 'data' is an array before mapping
    if (Array.isArray(data)) {
      return data.map((exp: { slug: string; locale: string }) => ({
        slug: exp.slug,
        locale: exp.locale,
      }));
    }

    // If data is null or not an array, return an empty array
    return [];
  } catch (error) {
    console.error("Error fetching slugs for static generation:", error);
    return []; // Return empty array on error to prevent build failure
  }
}

// --- Page Component (Now a Server Component) ---
export default async function ExperiencePage({ params }: PageProps ) {
  const { slug, locale } = await params;

  // Fetch data on the server side
  const [dictionary, experienceData] = await Promise.all([
    getDictionary(locale), // This now correctly runs on the server
    getExperience(slug, locale), // This fetch also runs on the server
  ]);

  if (!experienceData) {
    notFound();
  }

  // Render the Client Component and pass down the server-fetched data as props
  return (
    <ExperienceView
      dictionary={dictionary} // Pass the dictionary
      experienceData={experienceData} // Pass the experience data
      locale={locale} // Pass the current locale
    />
  );
}
