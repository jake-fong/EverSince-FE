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
  link: string;
  heroHeading: BlocksContent;
  heroText: BlocksContent;
  heroBanner: {
    url: string;
    alternativeText: string | null;
  };
};

export default function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [emblaRef] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5000 }),
  ]);

  return (
    <div className="embla" ref={emblaRef}>
      <div className="embla__container">
        {banners.map((banner, index) => {
          let absoluteLink = banner.link || '/';
          if (absoluteLink && !absoluteLink.startsWith('http')) {
            absoluteLink = `https://${absoluteLink}`;
          }
          
          return (
            <div className="embla__slide" key={banner.id}>
              <Link href={absoluteLink} className="block">
                <div className="relative w-full" style={{ height: '400px' }}>
                  <Image
                    src={banner.heroBanner.url}
                    alt={banner.heroBanner.alternativeText || 'Hero Banner'}
                    fill
                    style={{ objectFit: 'cover' }}
                    priority={index === 0}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 p-4 text-center text-white">
                    <div className="text-4xl font-bold">
                      <BlocksRenderer content={banner.heroHeading} />
                    </div>
                    <div className="mt-4 text-xl">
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
