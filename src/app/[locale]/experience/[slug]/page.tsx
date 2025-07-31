// src/app/[locale]/experience/[slug]/page.tsx
// IMPORTANT: REMOVE 'use client'; from here. This is now a Server Component.

import { notFound } from 'next/navigation';
import { BlocksContent } from '@strapi/blocks-react-renderer'; 
import { getDictionary } from '../../../lib/dictionaries'; // This is a server-only import
import { Locale } from '../../../lib/locale';
import ExperienceClientWrapper from './experienceWrapper';

// Define the Experience interface here. Make fixedPricing optional.
// It's highly recommended to move this to a central types file.
interface Experience {
  id: number;
  documentId: string;
	title: string;
	metaTitle: string;
	metaDescription: string;
	type: string;
	slug: string;
	experienceDescription: BlocksContent;
	experienceDetails: BlocksContent;
  termsAndConditions: BlocksContent;
	experienceImage: {
		url: string;
		alternativeText: string | null;
	}[]
  experienceVideo: string
  sweepstakesPricing?: {
    priceOption1: number;
    priceOption2: number;
    priceOption3: number;
    priceOption4: number;
    priceDescription1: string;
    priceDescription2: string;
    priceDescription3: string;
    priceDescription4: string;
  }
  fixedPricing?: { // Made fixedPricing optional here
    price: number;
    quantity: number;
  }
  luminary: {
    luminaryName: string;
    luminaryDescription: BlocksContent;
    luminaryProfilePic: {
      url: string;
      alternativeText: string | null;
    }
  }
  charity: {
    charityName: string;
    charityDescription: BlocksContent;
    charityProfilePic: {
      url: string;
      alternativeText: string | null;
    }
  }
}

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// --- Data Fetching Functions (These are Server Functions) ---
async function getExperience(slug: string, locale: Locale): Promise<Experience | null> {
  const refinedApiUrl = `${strapiUrl}/api/experiences?filters[slug][$eq]=${slug}&locale=${locale}&populate[experienceImage]=true&populate[luminary][populate][luminaryProfilePic]=true&populate[charity][populate][charityProfilePic]=true&populate[sweepstakesPricing]=true&populate[fixedPricing]=true`;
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
    return data.map((exp:  { slug: string; locale: string  }) => ({
      slug: exp.slug,
      locale: exp.locale,
    }));
  } catch (error) {
    console.error("Error fetching slugs for static generation:", error);
    return [];
  }
}

// --- Page Component (Now a Server Component) ---
export default async function ExperiencePage({ params }: { params: { slug: string; locale: Locale } }) {
  const resolvedParams = await params;
  const { slug, locale } = resolvedParams;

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
    <ExperienceClientWrapper
      dictionary={dictionary} // Pass the dictionary
      experienceData={experienceData} // Pass the experience data
      locale={locale} // Pass the current locale
    />
  );
}