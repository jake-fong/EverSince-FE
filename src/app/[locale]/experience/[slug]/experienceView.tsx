'use client';

import Image from 'next/image';
import { useState, useRef } from 'react'; 
import { BlocksRenderer, BlocksContent } from '@strapi/blocks-react-renderer';
import useEmblaCarousel from 'embla-carousel-react';

// Define CartItem interface here or import from a shared file
interface CartItem {
  id: string;
  experienceDocumentId?: string;
  name: string;
  description:string;
  price: number;
  type: 'Fixed Price' | 'Sweepstakes';
}

interface Experience {
  documentId: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  type: 'Fixed Price' | 'Sweepstakes';
  slug: string;
  experienceDescription: BlocksContent;
  experienceDetails: BlocksContent;
  termsAndConditions: BlocksContent;
  experienceImage: {
    url: string;
    alternativeText: string | null;
  }[]
  experienceVideo: string;
  sweepstakesPricing?: { // Made optional
    priceOption1: number;
    priceOption2: number;
    priceOption3: number;
    priceOption4: number;
    priceDescription1: string;
    priceDescription2: string;
    priceDescription3: string;
    priceDescription4: string;
  }
  fixedPricing?: { // Made optional
    price: number;
    quantity: number;
  }
  luminary: {
    luminaryName: string;
    luminaryDescription: BlocksContent;
    luminaryProfilePic: {
      url: string;
      alternativeText: string | null;
    }
  }
  charity: {
    charityName: string;
    charityDescription: BlocksContent;
    charityProfilePic: {
      url: string;
      alternativeText: string | null;
    }
  }
}

// Add onAddToCart prop
interface ExperienceViewProps {
  experience: Experience;
  onAddToCart: (item: CartItem) => void;
}

export default function ExperienceView({ experience, onAddToCart }: ExperienceViewProps) {
  const images = experience.experienceImage;
  // Use optional chaining for pricing objects
  const sweepstakesPrices = experience.sweepstakesPricing;
  const fixedPrice = experience.fixedPricing;

  // Use optional chaining for luminary and charity profile pics
  const luminaryProfilePicUrl = experience.luminary?.luminaryProfilePic?.url;
  const charityProfilePicUrl = experience.charity?.charityProfilePic?.url;

  // State for accordion sections
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  // Embla Carousel hook
  const [emblaRef] = useEmblaCarousel({ loop: true });

  // Function to determine if the video URL is a YouTube embed URL
  const isYouTubeEmbed = (url: string) => {
    return url.includes('youtube.com/embed/') || url.includes('youtu.be/');
  };

  // Description Tab Data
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

  // Set the first available tab as active by default
  const [activeTabId, setActiveTabId] = useState(
    tabs.length > 0 ? tabs[0].id : null
  );

  // Find the content for the currently active tab
  const currentTabContent = tabs.find((tab) => tab.id === activeTabId)?.content;

  // Function to handle adding a sweepstakes option to cart
  const handleSweepstakesEnterClick = (price: number, desc: string) => {
    const item: CartItem = {
      id: `${experience.slug}-sweepstakes-${price}`, // This remains the unique ID for the cart
      experienceDocumentId: experience.documentId, // This is the parent experience documentId for validation
      name: `${experience.title}`,
      description: desc,
      price: price,
      type: 'Sweepstakes', // Explicitly add the type
    };
    onAddToCart(item);
  };

  // Function to handle adding a fixed price item to cart
  const handleFixedPriceBuyClick = () => {
    if (fixedPrice) {
        const item: CartItem = {
            id: `${experience.slug}-fixed-${fixedPrice.price}`,
            experienceDocumentId: experience.documentId, // This is the parent experience documentId for validation
            name: `${experience.title}`,
            description: `${fixedPrice.quantity} items`,
            price: fixedPrice.price,
            type: 'Fixed Price', // Explicitly add the type
        };
        onAddToCart(item);
    }
  };

  // Create a ref for the target price section
  const priceSectionRef = useRef<HTMLDivElement>(null);

  // Function to scroll to the price section
  const scrollToPriceSection = () => {
    if (priceSectionRef.current) {
      priceSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); // 'block: "start"' scrolls to the top of the element
    }
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <article className="flex flex-col gap-y-8">

        <div className="flex flex-row gap-x-8">
          {/* Left Column */}
          <div className="w-2/3 mb-8">
            {/* Image Carousel (Embla Carousel) */}
            {images && images.length > 0 && (
                <div className="embla shadow-2xl mb-8" ref={emblaRef}>
                  <div className="embla__container">
                    {images.map((img) => (
                      <div key={img.url} className="embla__slide">
                        <div className="relative aspect-video w-full h-full">
                          <Image
                            src={img.url}
                            alt={img.alternativeText || experience.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
            )}

            {/* Conditional Video Player */}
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

            {/* Tabs Section: Experience, Luminary, Charity Descriptions */}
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

                    {/* Conditional rendering for Luminary Profile Pic */}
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

                    {/* Conditional rendering for Charity Profile Pic */}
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
          
          {/* Right Column */}
          <div className="flex flex-col w-1/3 bg-neutral-100 p-4 shadow-xl">
            {/* Title */}
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{experience.title}</h1>

            {/* Charity */}
            <h3 className="text-sm text-gray-900 mb-4">{experience.charity.charityName}</h3>

            {/* Buy Now / Enter Now Button */}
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
            
            {/* Experience Details Accordion */}
            <div className="bg-neutral-100 px-3 py-4 border-t border-l border-r border-neutral-300">
              <button
                className="w-full flex justify-between items-center text-left text-sm font-medium text-gray-900 focus:outline-none"
                onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                aria-expanded={isDetailsOpen}
              >
                <h2>Details</h2>
                <span className="text-neutral-500 cursor-pointer">{isDetailsOpen ? '▲' : '▼'}</span> {/* Arrow indicator */}
              </button>
              {isDetailsOpen && (
                <div className="prose lg:prose-xl max-w-none text-sm mt-4"> {/* Added mt-4 for spacing */}
                  <BlocksRenderer content={experience.experienceDetails} />
                </div>
              )}
            </div>

            {/* Terms and Conditions Accordion */}
            <div className="bg-neutral-100 px-3 py-4 border-1 border-neutral-300">
              <button
                className="w-full flex justify-between items-center text-left text-sm font-medium text-gray-900 focus:outline-none"
                onClick={() => setIsTermsOpen(!isTermsOpen)}
                aria-expanded={isTermsOpen}
              >
                <h2>Terms and Conditions</h2>
                <span className="text-neutral-500 cursor-pointer">{isTermsOpen ? '▲' : '▼'}</span> {/* Arrow indicator */}
              </button>
              {isTermsOpen && (
                <div className="prose lg:prose-xl max-w-none text-sm mt-4"> {/* Added mt-4 for spacing */}
                  <BlocksRenderer content={experience.termsAndConditions} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sweepstakes Options */}
        {experience.type !== 'Fixed Price' && sweepstakesPrices && ( // Only show if not Fixed Price and sweepstakesPrices exists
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

        {/* Fixed Price Options */}
        {experience.type === 'Fixed Price' && fixedPrice && ( // Only show if Fixed Price and fixedPrice exists
            <div className="bg-neutral-100 shadow-xl p-8 flex flex-col items-center">
                <div className="text-2xl font-bold mb-2">${fixedPrice.price.toFixed(2)}</div>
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