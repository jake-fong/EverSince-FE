import Image from 'next/image';
import Link from 'next/link';
import { Experience } from '../../core/types';
import { Locale } from '../../lib/locale';

export default function HomeUpcomingGrid({ experiences, locale }: { experiences: Experience[], locale: Locale }) {
  if (!experiences || experiences.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        No upcoming experiences available.
      </div>
    );
  }

  // Sort by start date, soonest first
  const sortedExperiences = [...experiences].sort((a, b) => {
    const aHasDate = a.sweepstakesPricing?.startDate;
    const bHasDate = b.sweepstakesPricing?.startDate;

    // Group experiences with a startDate first, then those without.
    if (aHasDate && bHasDate) {
      // If both have a date, sort by date in descending order (newest first).
      // Corrected: Use the aHasDate and bHasDate variables directly.
      return new Date(bHasDate).getTime() - new Date(aHasDate).getTime();
    } else if (aHasDate) {
      // If only 'a' has a date, it should come first.
      return -1;
    } else if (bHasDate) {
      // If only 'b' has a date, it should come first.
      return 1;
    } else {
      // If neither has a date, sort by ID in descending order.
      return b.id - a.id;
    }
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