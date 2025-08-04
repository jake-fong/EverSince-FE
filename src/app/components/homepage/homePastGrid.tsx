import Image from 'next/image';
import Link from 'next/link';
import { Experience } from '../../core/types';

export default function HomePastGrid({ experiences }: { experiences: Experience[] }) {
  if (!experiences || experiences.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        No past experiences available.
      </div>
    );
  }

  // Sort by end date (most recent first) or creation date as a fallback.
  const sortedExperiences = [...experiences].sort((a, b) => {
    const getSortDate = (exp: Experience) => {
        if (exp.type === 'Sweepstakes' && exp.sweepstakesPricing?.endDate) {
            return new Date(exp.sweepstakesPricing.endDate).getTime();
        }
        return new Date(exp.createdAt).getTime();
    };

    const dateA = getSortDate(a);
    const dateB = getSortDate(b);

    return dateB - dateA; // Descending order
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {sortedExperiences.map((experience) => { 
        const imageUrl = experience.experienceImage?.[0]?.url;
        if (!imageUrl) {
          return null;
        }
        const imageAlt = experience.experienceImage?.[0]?.alternativeText || experience.title || "Experience Image";
        const luminaryName = experience.luminary?.luminaryName;
        const charityName = experience.charity?.charityName;

        return (
          <Link href={`/experience/${experience.slug}`} key={experience.id} className="group block overflow-hidden shadow-xl">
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