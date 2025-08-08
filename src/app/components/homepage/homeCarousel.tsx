"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';

// Define the shape of a single banner object for TypeScript
type Banner = {
  id: number;
  heroHeading: BlocksContent;
  heroText: BlocksContent;
  heroBanner: {
    url: string;
    alternativeText: string | null;
  };
  experience: {
    name: string;
    slug: string;
  }
};

export default function BannerCarousel({ banners, locale }: { banners: Banner[], locale: string }) {
  const [emblaRef] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5000 }),
  ]);


  return (
    <div className="embla" ref={emblaRef}>
      <div className="embla__container">
        {banners.map((banner, index) => {

          // Construct the new link using locale and the experience slug
          const bannerLink = `/${locale}/experience/${banner.experience.slug}`;
          
          return (
            <div className="embla__slide" key={banner.id}>
              <Link href={bannerLink} className="block">
                <div className="relative w-full aspect-[4/1]">
                  <Image
                    src={banner.heroBanner.url}
                    alt={banner.heroBanner.alternativeText || 'Hero Banner'}
                    fill
                    style={{ objectFit: 'cover' }}
                    priority={index === 0}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 text-center text-white p-4 ">
                    <div className="text-3xl font-normal">
                      <BlocksRenderer content={banner.heroHeading} />
                    </div>
                    <div className="mt-2 text-lg">
                      <BlocksRenderer content={banner.heroText} />
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          );

        })}
      </div>
    </div>
  );
}
