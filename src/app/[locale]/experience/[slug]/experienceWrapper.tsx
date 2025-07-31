'use client'; // This component is now explicitly a Client Component

import { BlocksContent } from '@strapi/blocks-react-renderer';
import Nav from '../../../components/navigation/nav';
import Footer from '../../../components/footer/footer';
import ExperienceView from './experienceView'; // This will be your existing ExperienceView
import { Locale } from '../../../lib/locale'; // Ensure Locale is imported
import { useCart } from '../../../../context/cartContext';
import { Dictionary } from '../../../lib/dictionaries';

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
  fixedPricing?: {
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

// Props passed from the Server Component `page.tsx`
interface ExperienceWrapperProps {
  dictionary: Dictionary; // Use a more specific type if `dictionary` is complex
  experienceData: Experience;
  locale: Locale;
}

export default function ExperienceWrapper({ dictionary, experienceData, locale }: ExperienceWrapperProps) {
  // Cart state management must live in a Client Component
  const { addToCart } = useCart();

  return (
    <>
      <Nav
        dictionary={dictionary.navigation}
        currentLocale={locale}
      />
      <ExperienceView
        experience={experienceData}
        onAddToCart={addToCart} // Pass function from context
      />
      <Footer dictionary={dictionary.footer} />
    </>
  );
}