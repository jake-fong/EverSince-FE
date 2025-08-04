'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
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
    };
    footer: {
      experience: string;
      experiences: string;
      sweepstakes: string;
      categories: string;
      locations: string;
      aboutUs: string;
      eversince: string;
      press: string;
      impact: string;
      support: string;
      privacy: string;
      termsandconditions: string;
      copyright_notice: string;
    };
    experience_grid: {
      filter_all: string;
      filter_current: string;
      filter_upcoming: string;
      filter_past: string;
      no_results: string;
      experience_image_alt: string;
    };
  };
  locale: Locale;
}

type FilterType = 'all' | 'current' | 'upcoming' | 'past';

function GridViewContent({ experiences, dictionary, locale }: ExperienceGridViewProps) {
  const searchParams = useSearchParams();
  const filterQuery = searchParams.get('filter');

  const [activeFilter, setActiveFilter] = useState<FilterType>(() => {
    if (filterQuery === 'current' || filterQuery === 'upcoming' || filterQuery === 'past') {
      return filterQuery;
    }
    return 'all';
  });
  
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
  ];

  return (
    <>
      <Nav dictionary={dictionary.navigation} currentLocale={locale} />
      <main className="container mx-auto px-4 py-12">
        {/* Filter Buttons Section */}
        <div className="flex justify-center items-center gap-4 mb-12">
          {filters.map(filter => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
                activeFilter === filter.key
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Experiences Grid */}
        {filteredAndSortedExperiences.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredAndSortedExperiences.map((experience) => {
              const imageUrl = experience.experienceImage?.[0]?.url;
              const imageAlt = experience.experienceImage?.[0]?.alternativeText || experience.title || expGridDict.experience_image_alt;
              const luminaryName = experience.luminary?.luminaryName;
              const charityName = experience.charity?.charityName;

              return (
                <Link href={`/experience/${experience.slug}`} key={experience.id} className="group block overflow-hidden shadow-xl rounded-lg">
                  <div className="relative">
                    <Image
                      src={imageUrl || '/images/default-banner.jpg'}
                      alt={imageAlt}
                      width={600}
                      height={400}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                  <div className="p-4 bg-white">
                    <h3 className="text-lg font-semibold text-gray-800 truncate">
                      {experience.title}
                    </h3>
                    {luminaryName && <p className="text-sm text-gray-600 mt-1">{luminaryName}</p>}
                    {charityName && <p className="text-sm text-gray-500 mt-1">{charityName}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-20">
            <p>{expGridDict.no_results}</p>
          </div>
        )}
      </main>
      <Footer dictionary={dictionary.footer} />
    </>
  );
}

export default function ExperienceGridView(props: ExperienceGridViewProps) {
  // Wrap the main content in Suspense to allow use of useSearchParams
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GridViewContent {...props} />
    </Suspense>
  );
}
