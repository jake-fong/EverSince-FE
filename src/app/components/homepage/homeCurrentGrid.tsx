import Image from 'next/image';
import Link from 'next/link';
import { Experience } from '../../core/types';
import { Locale } from '../../lib/locale';

export default function HomeCurrentGrid({ experiences, locale }: { experiences: Experience[], locale: Locale }) {
  if (!experiences || experiences.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        No current experiences available.
      </div>
    );
  }

  // Sort experiences: sweepstakes ending soonest appear first.
  const sortedExperiences = [...experiences].sort((a, b) => {
    const getSortDate = (exp: Experience) => {
      // Prioritize sorting by end date for active sweepstakes
      if (exp.type === 'Sweepstakes' && exp.sweepstakesPricing?.endDate) {
        return new Date(exp.sweepstakesPricing.endDate).getTime();
      }
      // Fallback to creation date for Fixed Price items
      return new Date(exp.createdAt).getTime();
    };

    const dateA = getSortDate(a);
    const dateB = getSortDate(b);

    // Sort in ascending order to show items ending soonest first
    return dateA - dateB;
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                className="w-full h-48 object-cover"
              />
            </div>
            <div className="p-4 bg-white">
              <h3 className="text-lg font-semibold text-gray-800 truncate">
                {experience.title}
              </h3>
              {luminaryName && (
                <p className="text-sm text-gray-600 mt-1">
                  {luminaryName}
                </p>
              )}
              {charityName && (
                <p className="text-sm text-gray-500 mt-1">
                  {charityName}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}