'use client';

import Image from 'next/image';
import { useState, useRef } from 'react';
import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import useEmblaCarousel from 'embla-carousel-react';
import { CartItem, Experience } from '../../../core/types';

interface ExperienceViewProps {
  experience: Experience;
  onAddToCart: (item: CartItem) => void;
}

export default function ExperienceView({ experience, onAddToCart }: ExperienceViewProps) {
  const images = experience.experienceImage;
  const sweepstakesPrices = experience.sweepstakesPricing;
  const fixedPrice = experience.fixedPricing;
  const luminaryProfilePicUrl = experience.luminary?.luminaryProfilePic?.url;
  const charityProfilePicUrl = experience.charity?.charityProfilePic?.url;

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [emblaRef] = useEmblaCarousel({ loop: true });
  const isYouTubeEmbed = (url: string) => {
    return url.includes('youtube.com/embed/') || url.includes('youtu.be/');
  };

  // Experience Tabs
  const tabs = [];

  if (experience.experienceDescription) {
    tabs.push({
      id: 'experience-desc',
      title: 'Description',
      content: experience.experienceDescription,
    });
  }

  if (experience.luminary?.luminaryDescription) {
    tabs.push({
      id: 'luminary-desc',
      title: `${experience.luminary.luminaryName || 'Luminary'}`,
      content: experience.luminary.luminaryDescription,
    });
  }

  if (experience.charity?.charityDescription) {
    tabs.push({
      id: 'charity-desc',
      title: `${experience.charity.charityName || 'Charity'}`,
      content: experience.charity.charityDescription,
    });
  }

  const [activeTabId, setActiveTabId] = useState(
    tabs.length > 0 ? tabs[0].id : null
  );

  const currentTabContent = tabs.find((tab) => tab.id === activeTabId)?.content;

  // Sweepstakes scroll to price options
  const priceSectionRef = useRef<HTMLDivElement>(null);
  const scrollToPriceSection = () => {
    if (priceSectionRef.current) {
      priceSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSweepstakesEnterClick = (price: number, desc: string) => {
    const item: CartItem = {
      id: `${experience.slug}-sweepstakes-${price}`,
      experienceDocumentId: experience.documentId,
      name: `${experience.title}`,
      description: desc,
      price: price,
      type: 'Sweepstakes',
    };
    onAddToCart(item);
  };

  // Fixed Price Buy Function
  const handleFixedPriceBuyClick = () => {
    if (fixedPrice) {
        const item: CartItem = {
            id: `${experience.slug}-fixed-${fixedPrice.price}`,
            experienceDocumentId: experience.documentId,
            name: `${experience.title}`,
            description: `${fixedPrice.quantity} items`,
            price: fixedPrice.price,
            type: 'Fixed Price',
        };
        onAddToCart(item);
    }
  };

  // Landing Page Section
  const startDate = sweepstakesPrices?.startDate
  
  let dateObject: Date | null = null;
  if (startDate) {
    dateObject = new Date(startDate);
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let upcoming: boolean = false;

  if (dateObject) {
    const dateToCompare = new Date(dateObject);
    dateToCompare.setHours(0, 0, 0, 0);
    upcoming = dateToCompare > today;
  }

  if (experience.type === 'Sweepstakes' && upcoming) {
    const landingPageImage = experience.landingPageImage?.url || '/images/default-banner.jpg'
    const landingPageImageAltText = experience.landingPageImage?.alternativeText || 'Landing Page Cover';

    return (
      <main> {/* Remove container mx-auto px-4 from main */}
        {/* Image Banner Section - This will now span full width */}
        <div className="w-full aspect-video mb-8 overflow-hidden">
          <Image
            src={landingPageImage}
            alt={landingPageImageAltText}
            fill // Essential for the image to fill its parent
            className="object-cover"
            priority
          />
        </div>

        {/* Rest of the content, now within a container for readability */}
        <article className="container mx-auto px-4 py-8 flex flex-col items-center text-center">
          {/* Heading Text */}
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            {experience.landingPageHeading ? (
              <BlocksRenderer content={experience.landingPageHeading} />
            ) : ( <></> )}
          </h2>

          {/* Body Text (e.g., description or custom message) */}
          <div className="prose lg:prose-xl max-w-2xl text-lg text-gray-700 leading-relaxed">
            {experience.landingPageText ? (
              <BlocksRenderer content={experience.landingPageText} />
            ) : ( <></> )}
          </div>
        </article>
      </main>
    );
  }

  // Render either sweepstakes or fixed price view
  return (
    <main className="container mx-auto px-4 py-8">
      <article className="flex flex-col gap-y-8">

        <div className="flex flex-row gap-x-8">
          <div className="w-2/3 mb-8">
            {images && images.length > 0 && (
                <div className="embla shadow-2xl mb-8" ref={emblaRef}>
                  <div className="embla__container">
                    {images.map((img) => (
                      <div key={img.url} className="embla__slide">
                        <div className="relative aspect-video w-full h-full">
                          <Image
                            src={img.url}
                            alt={img.alternativeText || experience.title || 'Experience image'}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
            )}

            {experience.experienceVideo && (
              <div className="mb-8 overflow-hidden shadow-xl">
                {isYouTubeEmbed(experience.experienceVideo) ? (
                  <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
                    <iframe
                      src={experience.experienceVideo.startsWith('https://youtu.be/') ? experience.experienceVideo.replace('https://youtu.be/', 'https://www.youtube.com/embed/') : experience.experienceVideo}
                      title="Experience Video"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute top-0 left-0 w-full h-full"
                    ></iframe>
                  </div>
                ) : (
                  <video
                    controls
                    className="w-full h-auto"
                    src={experience.experienceVideo}
                    preload="metadata"
                  >
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
            )}

            {tabs.length > 0 && (
              <div className="bg-neutral-100 shadow-xl mb-8">
                <div className="flex border-b border-gray-200">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      className={`flex-1 py-4 text-sm font-semibold focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${
                        activeTabId === tab.id
                          ? 'text-black bg-neutral-200'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                      onClick={() => setActiveTabId(tab.id)}
                    >
                      {tab.title}
                    </button>
                  ))}
                </div>

                {currentTabContent && (
                  <div className="prose lg:prose-xl text-sm px-6 py-4 max-w-none min-h-[300px] overflow-y-auto">
                    <BlocksRenderer content={currentTabContent} />

                    {activeTabId === 'luminary-desc' && luminaryProfilePicUrl && (
                      <div className="mt-6 flex justify-center">
                        <Image
                          src={luminaryProfilePicUrl}
                          alt="Luminary Profile Pic"
                          height={300}
                          width={200}
                        />
                      </div>
                    )}

                    {activeTabId === 'charity-desc' && charityProfilePicUrl && (
                      <div className="mt-6 flex justify-center">
                        <Image
                          src={charityProfilePicUrl}
                          alt="Charity Profile Pic"
                          height={300}
                          width={200}
                          className="rounded-lg shadow-md"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex flex-col w-1/3 bg-neutral-100 p-4 shadow-xl">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{experience.title}</h1>

            {experience.charity?.charityName && (
              <h3 className="text-sm text-gray-900 mb-4">{experience.charity.charityName}</h3>
            )}

            {experience.type === 'Fixed Price' ? (
              <button
                className="flex self-center bg-neutral-950 text-white text-sm px-12 py-3 mb-8 cursor-pointer"
                onClick={handleFixedPriceBuyClick}
              >
                Buy Now
              </button>
            ) : (
              <button
                className="flex self-center bg-neutral-950 text-white text-sm px-12 py-3 mb-8 cursor-pointer"
                onClick={scrollToPriceSection}
              >
                Enter Now
              </button>
            )}
            
            <div className="bg-neutral-100 px-3 py-4 border-t border-l border-r border-neutral-300">
              <button
                className="w-full flex justify-between items-center text-left text-sm font-medium text-gray-900 focus:outline-none"
                onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                aria-expanded={isDetailsOpen}
              >
                <h2>Details</h2>
                <span className="text-neutral-500 cursor-pointer">{isDetailsOpen ? '▲' : '▼'}</span>
              </button>
              {isDetailsOpen && experience.experienceDetails && (
                <div className="prose lg:prose-xl max-w-none text-sm mt-4">
                  <BlocksRenderer content={experience.experienceDetails} />
                </div>
              )}
            </div>

            <div className="bg-neutral-100 px-3 py-4 border-1 border-neutral-300">
              <button
                className="w-full flex justify-between items-center text-left text-sm font-medium text-gray-900 focus:outline-none"
                onClick={() => setIsTermsOpen(!isTermsOpen)}
                aria-expanded={isTermsOpen}
              >
                <h2>Terms and Conditions</h2>
                <span className="text-neutral-500 cursor-pointer">{isTermsOpen ? '▲' : '▼'}</span>
              </button>
              {isTermsOpen && experience.termsAndConditions && (
                <div className="prose lg:prose-xl max-w-none text-sm mt-4">
                  <BlocksRenderer content={experience.termsAndConditions} />
                </div>
              )}
            </div>
          </div>
        </div>

        {experience.type !== 'Fixed Price' && sweepstakesPrices && (
          <div className="grid grid-cols-4 bg-neutral-100 shadow-xl p-8 gap-4" ref={priceSectionRef}>
            <div className="flex flex-col justify-center items-center border-1 aspect-square">
              <div>{sweepstakesPrices.priceOption1}</div>
              <div>{sweepstakesPrices.priceDescription1}</div>
              <button
                className="bg-black text-white px-3 py-2 cursor-pointer"
                onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption1, sweepstakesPrices.priceDescription1)}
              >
                Enter
              </button>
            </div>
            <div className="flex flex-col justify-center items-center border-1 aspect-square">
              <div>{sweepstakesPrices.priceOption2}</div>
              <div>{sweepstakesPrices.priceDescription2}</div>
              <button
                className="bg-black text-white px-3 py-2 cursor-pointer"
                onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption2, sweepstakesPrices.priceDescription2)}
              >
                Enter
              </button>
            </div>
            <div className="flex flex-col justify-center items-center border-1 aspect-square">
              <div>{sweepstakesPrices.priceOption3}</div>
              <div>{sweepstakesPrices.priceDescription3}</div>
              <button
                className="bg-black text-white px-3 py-2 cursor-pointer"
                onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption3, sweepstakesPrices.priceDescription3)}
              >
                Enter
              </button>
            </div>
            <div className="flex flex-col justify-center items-center border-1 aspect-square">
              <div>{sweepstakesPrices.priceOption4}</div>
              <div>{sweepstakesPrices.priceDescription4}</div>
              <button
                className="bg-black text-white px-3 py-2 cursor-pointer"
                onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption4, sweepstakesPrices.priceDescription4)}
              >
                Enter
              </button>
            </div>
          </div>
        )}

        {experience.type === 'Fixed Price' && fixedPrice && (
            <div className="bg-neutral-100 shadow-xl p-8 flex flex-col items-center">
                <div className="text-2xl font-bold mb-2">
                  {fixedPrice.price !== null && fixedPrice.price !== undefined ? 
                    `$${fixedPrice.price.toFixed(2)}` : 
                    'Price not available' // Or a default value like "$0.00"
                  }
                </div>
                <div className="text-sm text-gray-700 mb-4">{fixedPrice.quantity} items</div>
                <button
                    className="bg-black text-white px-8 py-3"
                    onClick={handleFixedPriceBuyClick}
                >
                    Buy Now
                </button>
            </div>
        )}

      </article>
    </main>
  );
}