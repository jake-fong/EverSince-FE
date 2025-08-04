import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import { Experience } from '@/app/core/types';
import ExperienceGridView from '@/app/[locale]/experience/experienceGridView'; // The new client view component

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// --- Data Fetching Function ---
async function getAllExperiences(locale: Locale): Promise<Experience[]> {
  const apiUrl = `${strapiUrl}/api/experiences?populate=*&locale=${locale}`;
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

// --- Page Component (Server Component) ---
export default async function ExperiencesPage({ params }: PageProps) {
  const { locale } = await params;

  // Fetch all necessary data in parallel
  const [dictionary, experiences] = await Promise.all([
    getDictionary(locale),
    getAllExperiences(locale),
  ]);

  // Render the Client Component and pass down the server-fetched data as props
  return (
    <ExperienceGridView
      dictionary={dictionary}
      experiences={experiences}
      locale={locale}
    />
  );
}
