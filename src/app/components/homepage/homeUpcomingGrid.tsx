import Image from 'next/image';
import Link from 'next/link';

interface Experience {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  experienceImage: {
    url: string;
    alternativeText: string | null;
  }[];
  luminary: {
    luminaryName: string;
  } | null;
  charity: {
    charityName: string;
  } | null;
  createdAt: string;
}

export default function HomeUpcomingGrid({ experiences }: { experiences: Experience[] }) {
  if (!experiences || experiences.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        No upcoming experiences available.
      </div>
    );
  }

  const sortedExperiences = [...experiences].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return dateB - dateA; // Descending order (newest date comes first)
  })

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {sortedExperiences.map((experience) => { // Map over the sorted array
        const imageUrl = experience.experienceImage?.[0]?.url;
        const imageAlt = experience.experienceImage?.[0]?.alternativeText || experience.title;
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