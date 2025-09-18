'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import useEmblaCarousel from 'embla-carousel-react';
import { useCart } from '@/context/cartContext';
import { Experience, CartItem } from '@/app/core/types';
import { Locale } from '@/lib/locale';
import CountdownTimer from './CountdownTimer';
import SweepstakesPricing from './SweepstakesPricing';
import WinnerGallery from './WinnerGallery';
import FixedPricePurchase from './FixedPricePurchase';
import FreeEntryModal from './FreeEntryModal';

interface ExperienceDetailViewProps {
    experienceData: Experience;
    locale: Locale;
    isPast: boolean;
    dictionary: {
      experiencePage: {
        description_tab: string;
        luminary_fallback: string;
        charity_fallback: string;
        items_text: string;
        supporting_text: string;
        ends_in: string;
        buy_now_button: string;
        enter_now_button: string;
        see_winner_button: string;
        details_heading: string;
        fine_heading: string;
        terms_heading: string;
        enter_button: string;
        free_entry: string;
        winner_images_not_available: string;
        price_not_available: string;
        experience_image_alt: string;
        video_unsupported_text: string;
        first_name_placeholder: string;
        last_name_placeholder: string;
        email_placeholder: string;
        countdown: {
          days: string;
          hours: string;
          minutes: string;
          seconds: string;
          launching_soon: string;
        };
      };
      navigation: { [key: string]: string };
      cart: { [key: string]: string };
      footer: { [key: string]: string };
    };
}

export default function ExperienceDetailView({ experienceData, dictionary, locale, isPast }: ExperienceDetailViewProps) {
  const { addToCart } = useCart();
  const [activeTabId, setActiveTabId] = useState('experience-desc');
  const [isFineOpen, setIsFineOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const priceSectionRef = useRef<HTMLDivElement>(null);
  const winnerSectionRef = useRef<HTMLDivElement>(null);
  const expDict = dictionary.experiencePage;

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const tabs = [];
  if (experienceData.experienceDescription) tabs.push({ id: 'experience-desc', title: expDict.description_tab, content: experienceData.experienceDescription });
  if (experienceData.luminary?.luminaryDescription) tabs.push({ id: 'luminary-desc', title: experienceData.luminary.luminaryName || expDict.luminary_fallback, content: experienceData.luminary.luminaryDescription });
  if (experienceData.charity?.charityDescription) tabs.push({ id: 'charity-desc', title: experienceData.charity.charityName || expDict.charity_fallback, content: experienceData.charity.charityDescription });
  
  const currentTabContent = tabs.find(tab => tab.id === activeTabId)?.content;

  const scrollToPriceSection = () => priceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const scrollToWinnerSection = () => winnerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleSweepstakesEnterClick = (price: number, entries: number) => {
    const item: CartItem = {
      id: `${experienceData.slug}`,
      name: `${experienceData.title} - US$${price}`,
      experienceDocumentId: experienceData.documentId, 
      description: `${entries} entries`,
      price,
      priceId: `${experienceData.slug}-${price}`,
      type: 'Sweepstakes',
      entries,
      quantity: 1,
    };
    addToCart(item);
  };
  
  const handleFixedPriceBuyClick = () => {
    if (experienceData.fixedPricing) {
        const item: CartItem = {
            id: `${experienceData.slug}`,
            experienceDocumentId: experienceData.documentId,
            name: `${experienceData.title}`,
            description: `${experienceData.fixedPricing.quantity} ${expDict.items_text}`,
            price: experienceData.fixedPricing.price,
            priceId: `${experienceData.slug}`,
            type: 'Fixed Price',
        };
        addToCart(item);
    }
  };

  const isYouTubeEmbed = (url: string) => url.includes('youtube.com/embed/') || url.includes('youtu.be/');

  const rawWinnerImages = experienceData.winner?.winnerImages;
  const normalizedWinnerImages = rawWinnerImages
    ? Array.isArray(rawWinnerImages) ? rawWinnerImages : [rawWinnerImages]
    : [];

  return (
    <article className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-y-8">
      <div className="flex flex-col lg:flex-row gap-y-8 lg:gap-y-0 lg:gap-x-8">
        <div className="w-full lg:w-2/3">
          {experienceData.experienceImage && experienceData.experienceImage.length > 0 && (
            <div className="relative">
              <div className="embla shadow-2xl mb-4 sm:mb-8" ref={emblaRef}>
                <div className="embla__container">
                  {experienceData.experienceImage.map((img) => (
                    <div key={img.url} className="embla__slide">
                      <div className="relative aspect-video w-full h-full">
                        <Image src={img.url} alt={img.alternativeText || experienceData.title || expDict.experience_image_alt} fill className="object-cover" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 sm:p-2 rounded-full cursor-pointer z-10" onClick={scrollPrev} aria-label="Previous slide">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 sm:w-6 sm:h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
              </button>
              <button className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 sm:p-2 rounded-full cursor-pointer z-10" onClick={scrollNext} aria-label="Next slide">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 sm:w-6 sm:h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
              </button>
            </div>
          )}

          {experienceData.experienceVideo && (
            <div className="mb-8 overflow-hidden shadow-xl">
              {isYouTubeEmbed(experienceData.experienceVideo) ? (
                <div className="relative aspect-video">
                  <iframe src={experienceData.experienceVideo.startsWith('https://youtu.be/') ? experienceData.experienceVideo.replace('https://youtu.be/', 'https://www.youtube.com/embed/') : experienceData.experienceVideo} title="Experience Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute top-0 left-0 w-full h-full"></iframe>
                </div>
              ) : (
                <video controls className="w-full h-auto" src={experienceData.experienceVideo} preload="metadata">{expDict.video_unsupported_text}</video>
              )}
            </div>
          )}

          {tabs.length > 0 && (
            <div className="bg-neutral-100 shadow-xl mb-8">
              <div className="flex border-b border-neutral-200">
                {tabs.map((tab) => (
                  <h6 key={tab.id} className={`flex-1 py-4 px-2 text-sm font-medium text-center focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${ activeTabId === tab.id ? 'text-neutral-800 bg-neutral-200' : 'text-neutral-800'}`} onClick={() => setActiveTabId(tab.id)}>
                    {tab.title}
                  </h6>
                ))}
              </div>
              {currentTabContent && (
                <div className="prose lg:prose-xl text-sm font-medium p-6 sm:p-8 max-w-none min-h-[300px] overflow-y-auto">
                  <BlocksRenderer content={currentTabContent} />
                  {activeTabId === 'luminary-desc' && experienceData.luminary?.luminaryProfilePic?.url && (
                    <div className="mt-8 flex justify-center">
                      <Image src={experienceData.luminary.luminaryProfilePic.url} alt="Luminary Profile Pic" height={300} width={200} className="w-auto h-auto max-w-[200px]" />
                    </div>
                  )}
                  {activeTabId === 'charity-desc' && experienceData.charity?.charityProfilePic?.url && (
                    <div className="mt-8 flex justify-center">
                      <Image src={experienceData.charity.charityProfilePic.url} alt="Charity Profile Pic" height={300} width={200} className="w-auto h-auto max-w-[200px]" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
            
        <div className="flex flex-col w-full lg:w-1/3 bg-neutral-100 p-6 sm:p-8 shadow-xl self-start lg:sticky lg:top-8">
          <h1 className="text-3xl md:text-4xl text-neutral-900 mb-4 leading-tight">{experienceData.title}</h1>
          {experienceData.charity?.charityName && 
            <h4 className="text-base font-medium text-neutral-800 mb-8">
              {expDict.supporting_text} <span className="text-[#A09167]">{experienceData.charity.charityName}</span>
            </h4>
          }
          {!isPast && experienceData.type === 'Sweepstakes' && experienceData.sweepstakesPricing?.endDate && (
            <div className="text-left text-black mb-8">
              <h4 className="text-[15px] font-medium mb-4">{expDict.ends_in}</h4>
              <CountdownTimer targetDate={experienceData.sweepstakesPricing.endDate.toString()} dictionary={expDict.countdown} size="small" />
            </div>
          )}
          <div className="text-left text-black mb-8">
            <h5 className="text-[15px] font-medium mb-2">{expDict.details_heading}</h5>
            <div className="prose text-sm font-medium max-w-none leading-relaxed">
              { experienceData.experienceDetails && (<BlocksRenderer content={experienceData.experienceDetails} />)}
            </div>
          </div>
          {experienceData.type === 'Fixed Price' ? (
            <button className="flex w-full sm:w-auto justify-center self-center bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 mb-8 cursor-pointer" onClick={handleFixedPriceBuyClick}>
              {expDict.buy_now_button}
            </button>
          ) : (
            isPast ? (
              <button className="flex w-full sm:w-auto justify-center bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 mb-8 cursor-pointer" onClick={scrollToWinnerSection}>
                {expDict.see_winner_button}
              </button>
            ) : (
              <button className="flex w-full sm:w-auto justify-center self-center bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 mb-8 cursor-pointer" onClick={scrollToPriceSection}>
                {expDict.enter_now_button}
              </button>
            )
          )}
          <div className="bg-neutral-100 px-3 py-4 border-1 border-neutral-300">
            <button className="w-full flex justify-between items-center text-left text-sm font-medium text-neutral-900 focus:outline-none" onClick={() => setIsFineOpen(!isFineOpen)} aria-expanded={isFineOpen}>
              <h6 className="text-sm font-medium">{expDict.fine_heading}</h6>
              <span className="text-neutral-950 cursor-pointer">{isFineOpen ? '▲' : '▼'}</span>
            </button>
            {isFineOpen && experienceData.finePrint && (
              <div className="prose lg:prose-xl max-w-none text-sm font-medium mt-4 leading-relaxed">
                <BlocksRenderer content={experienceData.finePrint} />
              </div>
            )}
          </div>
          <div className="bg-neutral-100 px-3 py-4 border-l-1 border-r-1 border-b-1 border-neutral-300">
            <button className="w-full flex justify-between items-center text-left text-sm font-medium text-neutral-900 focus:outline-none" onClick={() => setIsTermsOpen(!isTermsOpen)} aria-expanded={isTermsOpen}>
              <h6 className="text-sm font-medium">{expDict.terms_heading}</h6>
              <span className="text-neutral-950 cursor-pointer">{isTermsOpen ? '▲' : '▼'}</span>
            </button>
            {isTermsOpen && experienceData.termsAndConditions && (
              <div className="prose lg:prose-xl max-w-none text-sm font-medium mt-4 leading-relaxed">
                <BlocksRenderer content={experienceData.termsAndConditions} />
              </div>
            )}
          </div>
      </div>
      </div>

      <div ref={priceSectionRef}>
        {experienceData.type === 'Sweepstakes' && !isPast && experienceData.sweepstakesPricing && (
          <SweepstakesPricing 
            prices={experienceData.sweepstakesPricing} 
            dictionary={{
              enter_button: expDict.enter_button,
              free_entry: expDict.free_entry
            }} 
            onEnterClick={handleSweepstakesEnterClick}
            onFreeEntryClick={() => setIsPopupOpen(true)}
          />
        )}
      </div>
        
      <div ref={winnerSectionRef}>
        {experienceData.type === 'Sweepstakes' && isPast && (
          <WinnerGallery 
            winnerImages={normalizedWinnerImages}
            dictionary={{ winner_images_not_available: expDict.winner_images_not_available }}
          />
        )}
      </div>

      {experienceData.type === 'Fixed Price' && experienceData.fixedPricing && (
        <FixedPricePurchase 
          fixedPrice={experienceData.fixedPricing}
          dictionary={{
            price_not_available: expDict.price_not_available,
            items_text: expDict.items_text,
            buy_now_button: expDict.buy_now_button
          }}
          onBuyClick={handleFixedPriceBuyClick}
        />
      )}

      {isPopupOpen && (
        <FreeEntryModal
          dictionary={dictionary}
          experienceData={experienceData}
          locale={locale}
          onClose={() => setIsPopupOpen(false)}
        />
      )}
    </article>
  );
}