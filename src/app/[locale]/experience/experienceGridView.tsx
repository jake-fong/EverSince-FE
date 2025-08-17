'use client';

import { useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Experience } from '@/app/core/types';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';
import { Locale } from '@/app/lib/locale';

interface ExperienceGridViewProps {
  experiences: Experience[];
  dictionary: {
    navigation: {
      experiences: string;
      sweepstakes: string;
      categories: string;
      locations: string;
      account: string;
      login: string;
      logout: string;
      fixed_price: string;
    };
    cart: {
      shopping_cart: string;
      your_cart_is_empty: string;
      apply: string;
      discount: string;
      subtotal: string;
      total: string;
      checkout: string;
    }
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
    experience_grid: {
      filter_all: string;
      filter_current: string;
      filter_upcoming: string;
      filter_past: string;
      filter_sweepstakes: string;
      filter_fixed_price: string;
      no_results: string;
      experience_image_alt: string;
      supporting_text: string;
    };
  };
  locale: Locale;
}

type FilterType = 'all' | 'current' | 'upcoming' | 'past' | 'sweepstakes' | 'fixed-price';

function GridViewContent({ experiences, dictionary, locale }: ExperienceGridViewProps) {
  // Use Next.js hooks for routing and search parameters
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterQuery = searchParams.get('filter');

  const getValidFilter = (filter: string | null): FilterType => {
    const validFilters: FilterType[] = ['current', 'upcoming', 'past', 'sweepstakes', 'fixed-price'];
    if (filter && validFilters.includes(filter as FilterType)) {
      return filter as FilterType;
    }
    return 'all';
  };

  // Derive activeFilter directly from the URL, removing local state management
  const activeFilter = getValidFilter(filterQuery);

  const expGridDict = dictionary.experience_grid;

  const filteredAndSortedExperiences = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let filtered = experiences;

    if (activeFilter !== 'all') {
        filtered = experiences.filter(exp => {
            switch (activeFilter) {
                case 'current':
                  const isCurrentSweepstakes = exp.type === 'Sweepstakes' && exp.sweepstakesPricing?.startDate && exp.sweepstakesPricing?.endDate && new Date(exp.sweepstakesPricing.startDate) <= today && new Date(exp.sweepstakesPricing.endDate) >= today;
                  const isCurrentFixedPrice = exp.type === 'Fixed Price' && exp.fixedPricing && exp.fixedPricing.quantity > 0;
                  return isCurrentSweepstakes || isCurrentFixedPrice;
                
                case 'upcoming':
                  const hasFutureStartDate = exp.type === 'Sweepstakes' && exp.sweepstakesPricing?.startDate && new Date(exp.sweepstakesPricing.startDate) > today;
                  const hasNoStartDate = exp.type === 'Sweepstakes' && !exp.sweepstakesPricing?.startDate;
                  return hasFutureStartDate || hasNoStartDate;

                case 'past':
                  const isPastSweepstakes = exp.type === 'Sweepstakes' && exp.sweepstakesPricing?.endDate && new Date(exp.sweepstakesPricing.endDate) < today;
                  const isSoldOutFixedPrice = exp.type === 'Fixed Price' && exp.fixedPricing?.quantity === 0;
                  return isPastSweepstakes || isSoldOutFixedPrice;
                
                case 'sweepstakes':
                  return exp.type === 'Sweepstakes';

                case 'fixed-price':
                  return exp.type === 'Fixed Price';

                default:
                  return true;
            }
        });
    }
    
    // Sort the filtered results by ID in descending order
    return filtered.sort((a, b) => b.id - a.id);

  }, [activeFilter, experiences]);

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: expGridDict.filter_all },
    { key: 'current', label: expGridDict.filter_current },
    { key: 'upcoming', label: expGridDict.filter_upcoming },
    { key: 'past', label: expGridDict.filter_past },
    { key: 'sweepstakes', label: expGridDict.filter_sweepstakes },
    { key: 'fixed-price', label: expGridDict.filter_fixed_price },
  ];

  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="flex justify-center sm:justify-start items-center flex-wrap gap-2 mb-6">
          {filters.map(filter => (
            <button
              key={filter.key}
              onClick={() => {
                // Update the URL's search parameter to trigger a re-render
                const newSearchParams = new URLSearchParams(searchParams.toString());
                newSearchParams.set('filter', filter.key);
                router.push(`?${newSearchParams.toString()}`);
              }}
              className={`px-4 py-2 text-sm font-medium rounded-full cursor-pointer transition-colors duration-200 ${
                activeFilter === filter.key
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {filteredAndSortedExperiences.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredAndSortedExperiences.map((experience) => {
              const imageUrl = experience.experienceImage?.[0]?.url;
              const imageAlt = experience.experienceImage?.[0]?.alternativeText || experience.title || expGridDict.experience_image_alt;
              const luminaryName = experience.luminary?.luminaryName;
              const charityName = experience.charity?.charityName;

              return (
                <Link href={`/${locale}/experience/${experience.slug}`} key={experience.id} className="group block overflow-hidden shadow-xl">
                  <div className="relative">
                    <Image
                      src={imageUrl || '/images/default-banner.jpg'}
                      alt={imageAlt}
                      width={600}
                      height={400}
                      className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 bg-white">
                    <h6 className="text-neutral-800 text-[15px] font-medium leading-tight line-clamp-2 min-h-[45px]">
                      {experience.title}
                    </h6>
                    {luminaryName && <p className="text-sm font-medium text-neutral-800 mt-2 truncate">{luminaryName}</p>}
                    {charityName && <p className="text-[13px] font-medium text-neutral-600 truncate">{expGridDict.supporting_text} {charityName}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-neutral-500 py-20">
            <p>{expGridDict.no_results}</p>
          </div>
        )}
      </main>
      <Footer dictionary={dictionary.footer} locale={locale} />
    </>
  );
}

export default function ExperienceGridView(props: ExperienceGridViewProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GridViewContent {...props} />
    </Suspense>
  );
}