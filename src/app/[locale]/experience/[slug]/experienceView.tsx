'use client';

import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';
import UpcomingExperienceView from './components/UpcomingExperienceView';
import ExperienceDetailView from './components/ExperienceDetailView';
import { Experience } from '@/app/core/types';
import { Locale } from '@/lib/locale';
interface Dictionary {
  experiencePage: {
    description_tab: string;
    luminary_fallback: string;
    charity_fallback: string;
    items_text: string;
    landing_page_cover_alt: string;
    coming_soon: string;
    coming_soon_text: string;
    coming_soon_form_heading: string;
    launching_in: string;
    first_name_placeholder: string;
    last_name_placeholder: string;
    email_placeholder: string;
    success: string;
    success_message: string;
    notify_me_button: string;
    experience_image_alt: string;
    video_unsupported_text: string;
    supporting_text: string;
    ends_in: string;
    buy_now_button: string;
    enter_now_button: string;
    see_winner_button: string;
    details_heading: string;
    fine_heading: string;
    terms_heading: string;
    enter_button: string;
    free_entry: string;
    price_not_available: string;
    countdown: {
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
      launching_soon: string;
    };
    winner_images_not_available: string;
  };
  navigation: {
    experiences: string;
    sweepstakes: string;
    fixed_price: string;
    categories: string;
    locations: string;
    account: string;
    login: string;
    logout: string;
  };
  cart: {
    shopping_cart: string;
    your_cart_is_empty: string;
    apply: string;
    discount: string;
    subtotal: string;
    total: string;
    checkout: string;
  };
  footer: {
    connect_with_us: string;
    need_help: string;
    experience: string;
    experiences: string;
    sweepstakes: string;
    fixed_price: string;
    categories: string;
    locations: string;
    aboutUs: string;
    eversince: string;
    press: string;
    impact: string;
    support: string;
    privacy: string;
    termsofuse: string;
    copyright_notice: string;
  };
}

interface ExperienceViewProps {
  dictionary: Dictionary;
  experienceData: Experience;
  locale: Locale;
}

export default function ExperienceView({ dictionary, experienceData, locale }: ExperienceViewProps) {
  const startDate = experienceData.sweepstakesPricing?.startDate;
  const endDate = experienceData.sweepstakesPricing?.endDate;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isUpcoming = !!(experienceData.type === 'Sweepstakes' && (!startDate || new Date(startDate) > today));
  const isPast = !!(experienceData.type === 'Sweepstakes' && endDate && new Date(endDate) < today);

  if (!dictionary?.experiencePage) {
    console.error("Dictionary is missing or incomplete.");
    return <div>Loading content...</div>;
  }

  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />
      <main>
        {isUpcoming ? (
          <UpcomingExperienceView
            experienceData={experienceData}
            dictionary={dictionary}
            locale={locale}
          />
        ) : (
          <ExperienceDetailView
            experienceData={experienceData}
            dictionary={dictionary}
            locale={locale}
            isPast={isPast}
          />
        )}
      </main>
      <Footer dictionary={dictionary.footer} locale={locale} />
    </>
  );
}