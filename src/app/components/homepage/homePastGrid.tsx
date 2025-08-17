import Image from 'next/image';
import Link from 'next/link';
import { Experience } from '@/app/core/types';
import { Locale } from '@/app/lib/locale';

interface HomePastGridProps {
  experiences: Experience[];
  locale: Locale;
  dictionary: {
    no_past_experiences: string;
    supporting_text: string;
  };
}

export default function HomePastGrid({ experiences, locale, dictionary }: HomePastGridProps) {
  if (!experiences || experiences.length === 0) {
    return (
      <div className="text-center text-neutral-500 py-10">
        {dictionary.no_past_experiences}
      </div>
    );
  }

  // Sort experiences by ID in descending order.
  const sortedExperiences = [...experiences].sort((a, b) => b.id - a.id);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {sortedExperiences.slice(0, 4).map((experience) => { 
        const imageUrl = experience.experienceImage?.[0]?.url;
        if (!imageUrl) {
          return null;
        }
        const imageAlt = experience.experienceImage?.[0]?.alternativeText || experience.title || "Experience Image";
        const luminaryName = experience.luminary?.luminaryName;
        const charityName = experience.charity?.charityName;

        return (
          <Link href={`/${locale}/experience/${experience.slug}`} key={experience.id} className="group block overflow-hidden shadow-xl">
            <div className="relative">
              <Image
                src={imageUrl}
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
              {luminaryName && (
                <p className="text-sm font-medium text-neutral-800 mt-2 truncate">
                  {luminaryName}
                </p>
              )}
              {charityName && (
                <p className="text-[13px] font-medium text-neutral-600 truncate">
                  {dictionary.supporting_text} {charityName}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}