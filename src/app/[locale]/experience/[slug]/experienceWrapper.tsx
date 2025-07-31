'use client'; 

import { BlocksContent } from '@strapi/blocks-react-renderer';
import Nav from '../../../components/navigation/nav';
import Footer from '../../../components/footer/footer';
import ExperienceView from './experienceView'; 
import { Locale } from '../../../lib/locale'; 
import { useCart } from '../../../../context/cartContext';
import { Dictionary } from '../../../lib/dictionaries';
import { Experience } from '../../../core/types';

interface ExperienceWrapperProps {
  dictionary: Dictionary; 
  experienceData: Experience;
  locale: Locale;
}

export default function ExperienceWrapper({ dictionary, experienceData, locale }: ExperienceWrapperProps) {
  const { addToCart } = useCart();

  return (
    <>
      <Nav
        dictionary={dictionary.navigation}
        currentLocale={locale}
      />
      <ExperienceView
        experience={experienceData}
        onAddToCart={addToCart} 
      />
      <Footer dictionary={dictionary.footer} />
    </>
  );
}