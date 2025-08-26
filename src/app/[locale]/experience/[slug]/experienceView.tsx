'use client';

import { useState, useRef, useEffect, FormEvent, useCallback } from 'react';
import Image from 'next/image';
import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import useEmblaCarousel from 'embla-carousel-react';
import Masonry from 'react-masonry-css';
import { useCart } from '@/context/cartContext';
import { Locale } from '@/lib/locale';
import { Experience, CartItem } from '@/app/core/types';
import Nav from '@/app/components/navigation/nav';
import Footer from '@/app/components/footer/footer';

// Props for the component
interface ExperienceViewProps {
  dictionary: {
    experiencePage: {
      description_tab: string;
      luminary_fallback: string;
      charity_fallback: string;
      items_text: string;
      notify_success_message_start: string;
      notify_success_message_end: string;
      landing_page_cover_alt: string;
      coming_soon: string;
      coming_soon_text: string;
      first_name_placeholder: string;
      last_name_placeholder: string;
      email_placeholder: string;
      success: string;
      success_message: string;
      notify_me_button: string;
      experience_image_alt: string;
      video_unsupported_text: string;
      supporting_text: string;
      ends_in: string;
      buy_now_button: string;
      enter_now_button: string;
      see_winner_button: string;
      details_heading: string;
      fine_heading: string
      terms_heading: string;
      enter_button: string;
      free_entry: string;
      price_not_available: string;
      countdown: {
        days: string;
        hours: string;
        minutes: string;
        seconds: string;
        launching_soon: string;
      };
      winner_images_not_available: string;
    };
    navigation: {
      experiences: string;
      sweepstakes: string;
      fixed_price: string;
      categories: string;
      locations: string;
      account: string;
      login: string;
      logout: string;
    };
    cart: {
      shopping_cart: string;
      your_cart_is_empty: string;
      apply: string;
      discount: string;
      subtotal: string;
      total: string;
      checkout: string;
    }
    footer: {
      connect_with_us: string;
      need_help: string;
      experience: string;
      experiences: string;
      sweepstakes: string;
      fixed_price: string;
      categories: string;
      locations: string;
      aboutUs: string;
      eversince: string;
      press: string;
      impact: string;
      support: string;
      privacy: string;
      termsofuse: string;
      copyright_notice: string;
    };
  };
  experienceData: Experience;
  locale: Locale;
}

// Props for the CountdownTimer helper
interface CountdownTimerProps {
    targetDate: string;
    dictionary: {
        days: string;
        hours: string;
        minutes: string;
        seconds: string;
        launching_soon: string;
    };
    size?: 'large' | 'small';
}

// Helper component for the countdown timer
const CountdownTimer = ({ targetDate, dictionary, size = 'large' }: CountdownTimerProps) => {
  const calculateTimeLeft = () => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft: { [key: string]: number } = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearTimeout(timer);
  });

  // Conditionally set styles based on the size prop
  const numberStyles = size === 'large' ? 'text-5xl md:text-6xl font-base' : 'text-4xl md:text-5xl font-medium';
  const labelStyles = size === 'large' ? 'text-xs md:text-sm font-semibold' : 'text-[10px] md:text-xs font-semibold';

  const timerComponents = Object.entries(timeLeft).map(([interval, value]) => {
    if (value === undefined) return null;
    const key = interval as 'days' | 'hours' | 'minutes' | 'seconds';
    return (
      <div key={interval} className="flex flex-col items-center mx-1 sm:mx-2">
        
        {/* Style for the numbers*/}
        <span className={`${numberStyles} mb-1`}>
          {String(value).padStart(2, '0')}
        </span>
        
        {/* Style for the labels */}
        <span className={`${labelStyles} uppercase`}>
          {dictionary[key]}
        </span>

      </div>
    );
  });

  return (
    <div className="flex justify-center">
      {timerComponents.length ? timerComponents : <span>{dictionary.launching_soon}</span>}
    </div>
  );
};

// The main view component
export default function ExperienceView({ dictionary, experienceData, locale }: ExperienceViewProps) {
  
  const { addToCart } = useCart();
  const [isFineOpen, setIsFineOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const priceSectionRef = useRef<HTMLDivElement>(null);
  const winnerSectionRef = useRef<HTMLDivElement>(null);

  // State for email notification subscription
  const [isSubscribed, setIsSubscribed] = useState(false);

  // State for popup
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [formMessage, setFormMessage] = useState({ text: '', type: '' });
  
  // Handlers for carousel navigation
  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);
  
  // Tab states
  const tabs = [];
  if (experienceData.experienceDescription) {
    tabs.push({ id: 'experience-desc', title: dictionary.experiencePage?.description_tab, content: experienceData.experienceDescription });
  }
  if (experienceData.luminary?.luminaryDescription) {
    tabs.push({ id: 'luminary-desc', title: `${experienceData.luminary.luminaryName || dictionary.experiencePage?.luminary_fallback}`, content: experienceData.luminary.luminaryDescription });
  }
  if (experienceData.charity?.charityDescription) {
    tabs.push({ id: 'charity-desc', title: `${experienceData.charity.charityName || dictionary.experiencePage?.charity_fallback}`, content: experienceData.charity.charityDescription });
  }

  const [activeTabId, setActiveTabId] = useState(tabs.length > 0 ? tabs[0].id : null);

  // Guard against undefined dictionary to prevent runtime crash.
  if (!dictionary || !dictionary.experiencePage) {
    console.error("Error: The 'dictionary' or 'dictionary.experiencePage' prop is undefined. Check that it is being passed correctly from the parent Server Component (page.tsx) and that your dictionary JSON files contain the 'experiencePage' key.");
    return <div>Loading...</div>; 
  }

  // All other component logic comes after hooks and the early return.
  const experience = experienceData;
  const expDict = dictionary.experiencePage;
  const images = experience.experienceImage;
  const landingImages = experience.landingPageImage;
  const sweepstakesPrices = experience.sweepstakesPricing;
  const fixedPrice = experience.fixedPricing;
  const luminaryProfilePicUrl = experience.luminary?.luminaryProfilePic?.url;
  const charityProfilePicUrl = experience.charity?.charityProfilePic?.url;
  const winner = experience.winner?.users_permissions_users
  const winnerImages = experience.winner?.winnerImages

  const currentTabContent = tabs.find((tab) => tab.id === activeTabId)?.content;

  const isYouTubeEmbed = (url: string) => url.includes('youtube.com/embed/') || url.includes('youtu.be/');

  const scrollToPriceSection = () => {
    priceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToWinnerSection = () => {
    winnerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Handler for sweepstakes enter button
  const handleSweepstakesEnterClick = (price: number, entries: number) => {

    const initialDescription = `${entries} entries`;
    const name = `${experience.title} - US$${price}`
    const priceId = `${experience.slug}-${price}`;
    
    const item: CartItem = { 
      id: `${experience.slug}`,
      name: name,
      experienceDocumentId: experience.documentId,
      description: initialDescription, 
      price: price, 
      priceId: priceId,
      type: 'Sweepstakes', 
      entries: entries,
      quantity: 1,
    };
    addToCart(item);
  };

  // Handler for fixed price buy button
  const handleFixedPriceBuyClick = () => {
    if (fixedPrice) {
      const item: CartItem = { 
        id: `${experience.slug}`, 
        experienceDocumentId: experience.documentId, 
        name: `${experience.title}`, 
        description: `${fixedPrice.quantity} ${expDict.items_text}`, 
        price: fixedPrice.price,
        priceId: `${experience.slug}`,
        type: 'Fixed Price' };
      addToCart(item);
    }
  };
  
  // Sweepstakes dates props
  const startDate = sweepstakesPrices?.startDate;
  const endDate = sweepstakesPrices?.endDate;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isUpcoming = experience.type === 'Sweepstakes' && (!startDate || new Date(startDate) > today);
  const isPast = experience.type === 'Sweepstakes' && endDate && new Date(endDate) < today;

  // Handler for landing page email notification signup
  const handleNotifySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    console.log('Client: Submitting form to API route.');

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email');
    const firstName = formData.get('firstName');
    const lastName = formData.get('lastName');
    const signupSource = experienceData.title; // Get from the prop
    const signupUrl = window.location.href; // Get the URL from the browser

    if (!email || !firstName || !lastName) {
      setFormMessage({ text: 'Please fill out all fields.', type: 'error' });
      return;
    }

    try {
      const response = await fetch('/api/klaviyo-subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          firstName,
          lastName,
          locale: locale,
          signupSource,
          signupUrl
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Client: API call failed.', errorData);
        throw new Error(errorData.message || 'Failed to subscribe.');
      }

      const result = await response.json();
      console.log('Client: Subscription successful.', result);

      // On success, set the state to show the success message
      setIsSubscribed(true);

    } catch (error: unknown) {
      console.error('Client: An error occurred during subscription.', error);
      let errorMessage = 'An unexpected error occurred.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      setFormMessage({ text: errorMessage, type: 'error' });
    }
  };

  // Handler for free entry submission
  const handleFreeEntrySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
    if (!strapiUrl) {
      setFormMessage({ text: 'Strapi URL is not defined.', type: 'error' });
      return;
    }

    // Client-side email validation
    const formData = new FormData(e.currentTarget);
    const emailValue = String(formData.get("email") || "").trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailValue)) {
      setFormMessage({ text: 'Please enter a valid email address.', type: 'error' });
      return;
    }

    try {
        // 1: Check for existing entry
        const existingEntriesResponse = await fetch(`${strapiUrl}/api/free-entries?filters[email][$eqi]=${email}&filters[slug][$eq]=${experienceData.slug}`);
        const existingEntriesData = await existingEntriesResponse.json();

        if (existingEntriesData.data && existingEntriesData.data.length > 0) {
            setFormMessage({ text: 'This email has already been used for this experience.', type: 'error' });
            return;
        }

        // 2: If no existing entry, create a new one
        const response = await fetch(`${strapiUrl}/api/free-entries`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              data: {
                firstName: firstName,
                lastName: lastName,
                email: email,
                experience: experienceData.title,
                slug: experienceData.slug,
                language: locale,
                source: "Form",
                freeEntries: 1
              },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to submit free entry.');
        }

        // Handle successful submission
        setFormMessage({ text: 'Your free entry has been submitted!', type: 'success' });
        setTimeout(() => {
          setIsPopupOpen(false); 
          setFirstName('');
          setLastName('');
          setEmail('');
          setFormMessage({ text: '', type: '' });
        }, 2000);

    } catch (error: unknown) {
        console.error('Submission error:', error);

        let errorMessage = 'An unexpected error occurred.';
        if (error instanceof Error) {
            errorMessage = error.message;
        }

        setFormMessage({ text: errorMessage, type: 'error' });
    }
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setFormMessage({ text: '', type: '' });
    setFirstName('');
    setLastName('');
    setEmail('');
  };

  // Define the number of columns for different screen sizes
  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    700: 1
  };

  // The main return combines the layout from the wrapper and the view logic
  return (
    <>
      <Nav dictionary={dictionary} locale={locale} />
      
      {isUpcoming ? (
        // Upcoming Experience Landing Page
        <main>
          <div className="flex flex-col lg:flex-row w-full gap-8 px-4 sm:px-8 py-8 md:py-16">
            {/* Image Column */}
            <div className="w-full lg:w-1/2 flex justify-center items-center relative h-64 md:h-auto min-h-[300px] lg:min-h-0"> 
              {landingImages && Array.isArray(landingImages) && landingImages.length > 0 ? (
                landingImages.map((img: { url: string, alternativeText: string }) => (
                  <div className="embla__slide relative flex-[0_0_100%] h-full" key={img.url}>
                    <Image
                      src={img.url}
                      alt={img.alternativeText || expDict.landing_page_cover_alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))
              ) : (
                <div className="embla__slide relative flex-[0_0_100%] h-full">
                  <Image
                    src={'/images/default-banner.jpg'}
                    alt={expDict.landing_page_cover_alt}
                    fill
                    className="object-cover"
                  />
                </div>
              )}   
            </div>

            {/* Form Column */}
            <div className="flex flex-col w-full lg:w-1/2 justify-center items-center bg-neutral-100 shadow-xl p-8 sm:p-12 md:p-16">
              <div className="text-3xl sm:text-4xl mb-4 text-center">
                {experience.landingPageHeading ? <BlocksRenderer content={experience.landingPageHeading} /> : <h1>{expDict.coming_soon}</h1>}
              </div>

              <div className="prose prose-invert lg:prose-xl max-w-2xl text-base sm:text-lg text-black leading-relaxed mx-auto mb-8 text-center">
                {experience.landingPageText ? <BlocksRenderer content={experience.landingPageText} /> : <p>{expDict.coming_soon_text}</p>}
              </div>

              {startDate && 
                <div className='mb-8'>
                  <CountdownTimer 
                    targetDate={startDate} 
                    dictionary={expDict.countdown} 
                    size="large"
                  />
                </div>
              }

              {isSubscribed ? (
              // Success Message
              <div className="text-center">
                <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-4">
                  {expDict.success}
                </h2>
                <p className="text-neutral-700">
                  {expDict.success_message}
                </p>
              </div>
              ) : (
                // The original form
                <form onSubmit={handleNotifySubmit} className="w-full">
                  <label htmlFor="email-signup" className="sr-only">{expDict.email_placeholder}</label>

                  <div className="flex flex-col w-full gap-4">
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-x-4">
                      <input 
                        id="firstName-signup" 
                        type="text" 
                        name="firstName" 
                        required placeholder={expDict.first_name_placeholder}
                        className="w-full px-4 py-3 text-sm text-neutral-800 placeholder-neutral-400 border-1 border-neutral-300 focus:outline-none"
                        value={firstName}
                        onChange={(e) => {
                          const formatted = e.target.value
                            .split(" ")
                            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                            .join(" ");
                          setFirstName(formatted);
                        }}
                      />

                      <input 
                        id="lastName-signup" 
                        type="text" 
                        name="lastName" 
                        required placeholder={expDict.last_name_placeholder} 
                        className="w-full px-4 py-3 text-sm text-neutral-800 placeholder-neutral-400 border-1 border-neutral-300 focus:outline-none"
                        value={lastName}
                        onChange={(e) => {
                          const formatted = e.target.value
                            .split(" ")
                            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                            .join(" ");
                          setLastName(formatted);
                        }}
                      />
                    </div>

                    <input 
                      id="email-signup" 
                      type="email" 
                      name="email" 
                      required placeholder={expDict.email_placeholder} 
                      className="w-full px-4 py-3 text-sm text-neutral-800 placeholder-neutral-400 border-1 border-neutral-300 focus:outline-none" />

                    {formMessage.text && (
                      <p className={`text-center text-sm font-semibold ${formMessage.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
                        {formMessage.text}
                      </p>
                    )}

                    <button 
                      type="submit" 
                      className="px-8 py-3 self-center text-sm text-white bg-neutral-950 font-bold hover:bg-neutral-800 cursor-pointer">
                        {expDict.notify_me_button}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </main>
      ) : (
        // Main Experience View
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <article className="flex flex-col gap-y-8">
            <div className="flex flex-col lg:flex-row gap-y-8 lg:gap-y-0 lg:gap-x-8">
              <div className="w-full lg:w-2/3">
                {images && images.length > 0 && (
                    <div className="relative">
                      <div className="embla shadow-2xl mb-4 sm:mb-8" ref={emblaRef}>
                        <div className="embla__container">
                          {images.map((img) => (
                            <div key={img.url} className="embla__slide">
                              <div className="relative aspect-video w-full h-full">
                                <Image src={img.url} alt={img.alternativeText || experience.title || expDict.experience_image_alt} fill className="object-cover" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Previous Button */}
                      <button 
                        className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 sm:p-2 rounded-full cursor-pointer z-10" 
                        onClick={scrollPrev}
                        aria-label="Previous slide"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 sm:w-6 sm:h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                        </svg>
                      </button>

                      {/* Next Button */}
                      <button 
                        className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 sm:p-2 rounded-full cursor-pointer z-10" 
                        onClick={scrollNext}
                        aria-label="Next slide"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 sm:w-6 sm:h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      </button>
                    </div>
                )}

                {experience.experienceVideo && (
                  <div className="mb-8 overflow-hidden shadow-xl">
                    {isYouTubeEmbed(experience.experienceVideo) ? (
                      <div className="relative aspect-video">
                        <iframe src={experience.experienceVideo.startsWith('https://youtu.be/') ? experience.experienceVideo.replace('https://youtu.be/', 'https://www.youtube.com/embed/') : experience.experienceVideo} title="Experience Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute top-0 left-0 w-full h-full"></iframe>
                      </div>
                    ) : (
                      <video controls className="w-full h-auto" src={experience.experienceVideo} preload="metadata">
                        {expDict.video_unsupported_text}
                      </video>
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
                        {activeTabId === 'luminary-desc' && luminaryProfilePicUrl && (
                          <div className="mt-8 flex justify-center">
                            <Image src={luminaryProfilePicUrl} alt="Luminary Profile Pic" height={300} width={200} className="w-auto h-auto max-w-[200px]" />
                          </div>
                        )}
                        {activeTabId === 'charity-desc' && charityProfilePicUrl && (
                          <div className="mt-8 flex justify-center">
                            <Image src={charityProfilePicUrl} alt="Charity Profile Pic" height={300} width={200} className="w-auto h-auto max-w-[200px]" />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Right Column */}
              <div className="flex flex-col w-full lg:w-1/3 bg-neutral-100 p-6 sm:p-8 shadow-xl self-start lg:sticky lg:top-8">
                <h1 className="text-3xl md:text-4xl text-neutral-900 mb-4 leading-tight">{experience.title}</h1>
                {experience.charity?.charityName && 
                  <h4 className="text-base font-medium text-neutral-800 mb-8">
                    {expDict.supporting_text} <span className="text-[#A09167]">{experience.charity.charityName}</span>
                  </h4>
                }

                {/* Active Sweepstakes Countdown Timer */}
                {!isUpcoming && !isPast && experience.type === 'Sweepstakes' && sweepstakesPrices?.endDate && (
                  <div className="text-left text-black mb-8">
                    <h4 className="text-[15px] font-medium mb-4">{expDict.ends_in}</h4>
                    <CountdownTimer targetDate={sweepstakesPrices.endDate.toString()} dictionary={expDict.countdown} size="small" />
                  </div>
                )}

                {/* Experience Details */}
                <div className="text-left text-black mb-8">
                  <h5 className="text-[15px] font-medium mb-2">{expDict.details_heading}</h5>
                  <div className="prose text-sm font-medium max-w-none leading-relaxed">
                    { experience.experienceDetails && (
                      <BlocksRenderer content={experience.experienceDetails} />
                    )}
                  </div>
                </div>

                {/* Main Action Button Logic */}
                {experience.type === 'Fixed Price' ? (
                  <button className="flex w-full sm:w-auto justify-center self-center bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 mb-8 cursor-pointer" onClick={handleFixedPriceBuyClick}>
                    {expDict.buy_now_button}
                  </button>
                ) : (
                  // Sweepstakes button logic
                  isPast ? (
                    <div className="flex flex-col justify-center items-center">
                      <button className="flex w-full sm:w-auto justify-center bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 mb-8 cursor-pointer" onClick={scrollToWinnerSection}>
                        {expDict.see_winner_button}
                      </button>
                      
                    </div>
                  ) : (
                    <button className="flex w-full sm:w-auto justify-center self-center bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 mb-8 cursor-pointer" onClick={scrollToPriceSection}>
                      {expDict.enter_now_button}
                    </button>
                  )
                )}
                
                {/* Accordion Section */}
                <div className="bg-neutral-100 px-3 py-4 border-1 border-neutral-300">
                  <button className="w-full flex justify-between items-center text-left text-sm font-medium text-neutral-900 focus:outline-none" onClick={() => setIsFineOpen(!isFineOpen)} aria-expanded={isFineOpen}>
                    <h6 className="text-sm font-medium">{expDict.fine_heading}</h6>
                    <span className="text-neutral-950 cursor-pointer">{isFineOpen ? '▲' : '▼'}</span>
                  </button>
                  {isFineOpen && experience.finePrint && (
                    <div className="prose lg:prose-xl max-w-none text-sm font-medium mt-4 leading-relaxed">
                      <BlocksRenderer content={experience.finePrint} />
                    </div>
                  )}
                </div>

                <div className="bg-neutral-100 px-3 py-4 border-l-1 border-r-1 border-b-1 border-neutral-300">
                  <button className="w-full flex justify-between items-center text-left text-sm font-medium text-neutral-900 focus:outline-none" onClick={() => setIsTermsOpen(!isTermsOpen)} aria-expanded={isTermsOpen}>
                    <h6 className="text-sm font-medium">{expDict.terms_heading}</h6>
                    <span className="text-neutral-950 cursor-pointer">{isTermsOpen ? '▲' : '▼'}</span>
                  </button>
                  {isTermsOpen && experience.termsAndConditions && (
                    <div className="prose lg:prose-xl max-w-none text-sm font-medium mt-4 leading-relaxed">
                      <BlocksRenderer content={experience.termsAndConditions} />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Conditionally render sweepstakes pricing or an empty div */}
            {experience.type === 'Sweepstakes' && (
              isPast ? (
                <div className="bg-neutral-100 shadow-xl p-4 sm:p-8" ref={winnerSectionRef}>
                  {winnerImages && Array.isArray(winnerImages) && winnerImages.length > 0 ? (
                    <Masonry
                      breakpointCols={breakpointColumnsObj}
                      className="my-masonry-grid"
                      columnClassName="my-masonry-grid_column"
                    >
                      {winnerImages.map((img: { url: string, alternativeText: string }) => (
                        // The key should be on the outermost element in the map
                        <div key={img.url}>
                          <Image
                            src={img.url}
                            alt={img.alternativeText || 'Winner image'}
                            width={400}
                            height={400}
                            style={{ width: '100%', height: 'auto' }}
                          />
                        </div>
                      ))}
                    </Masonry>
                  ) : (
                    <p className="text-center text-neutral-500">{expDict.winner_images_not_available}</p>
                  )}
                </div>
              ) : (
                sweepstakesPrices && (
                  <div className="flex flex-col justify-center bg-neutral-100 shadow-xl px-4 sm:px-8 pt-8" ref={priceSectionRef}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="flex flex-col justify-center items-center border-1 py-8 px-4">
                        <div className="text-4xl sm:text-5xl mb-4">${sweepstakesPrices.priceOption1}</div>
                        <div className="text-sm font-medium text-center px-2 sm:px-8 mb-4 min-h-[40px]">{sweepstakesPrices.priceDescription1}</div>
                        <button className="bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 cursor-pointer w-full sm:w-auto" onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption1, sweepstakesPrices.priceEntry1)}>{expDict.enter_button}</button>
                      </div>
                      <div className="flex flex-col justify-center items-center border-1 py-8 px-4">
                        <div className="text-4xl sm:text-5xl mb-4">${sweepstakesPrices.priceOption2}</div>
                        <div className="text-sm font-medium text-center px-2 sm:px-8 mb-4 min-h-[40px]">{sweepstakesPrices.priceDescription2}</div>
                        <button className="bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 cursor-pointer w-full sm:w-auto" onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption2, sweepstakesPrices.priceEntry2)}>{expDict.enter_button}</button>
                      </div>
                      <div className="flex flex-col justify-center items-center border-1 py-8 px-4">
                        <div className="text-4xl sm:text-5xl mb-4">${sweepstakesPrices.priceOption3}</div>
                        <div className="text-sm font-medium text-center px-2 sm:px-8 mb-4 min-h-[40px]">{sweepstakesPrices.priceDescription3}</div>
                        <button className="bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 cursor-pointer w-full sm:w-auto" onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption3, sweepstakesPrices.priceEntry3)}>{expDict.enter_button}</button>
                      </div>
                      <div className="flex flex-col justify-center items-center border-1 py-8 px-4">
                        <div className="text-4xl sm:text-5xl mb-4">${sweepstakesPrices.priceOption4}</div>
                        <div className="text-sm font-medium text-center px-2 sm:px-8 mb-4 min-h-[40px]">{sweepstakesPrices.priceDescription4}</div>
                        <button className="bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 cursor-pointer w-full sm:w-auto" onClick={() => handleSweepstakesEnterClick(sweepstakesPrices.priceOption4, sweepstakesPrices.priceEntry4)}>{expDict.enter_button}</button>
                      </div>
                    </div>
                    <button onClick={() => setIsPopupOpen(true)} className="text-sm font-medium text-neutral-800 hover:text-neutral-600 hover:underline my-6 cursor-pointer self-center">
                      {expDict.free_entry}
                    </button>
                  </div>
                )
              )
            )}

            {experience.type === 'Fixed Price' && fixedPrice && (
              <div className="bg-neutral-100 shadow-xl p-8 flex flex-col items-center">
                <div className="text-2xl font-bold mb-2">
                  {fixedPrice.price !== null && fixedPrice.price !== undefined ? `$${fixedPrice.price.toFixed(2)}` : expDict.price_not_available}
                </div>
                <div className="text-sm text-neutral-700 mb-4">{fixedPrice.quantity} {expDict.items_text}</div>
                <button className="bg-black text-white px-8 py-3 w-full sm:w-auto" onClick={handleFixedPriceBuyClick}>{expDict.buy_now_button}</button>
              </div>
            )}
          </article>

          {/* Popup modal for free entry form */}
          {isPopupOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={closePopup}>
              <div className="bg-white p-8 rounded-lg shadow-xl relative w-full max-w-lg mx-4 sm:mx-0" onClick={(e) => e.stopPropagation()}>
                
                {/* Close Button */}
                <button onClick={closePopup} className="absolute top-4 right-4 text-neutral-950 hover:text-neutral-800 cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <h3 className="text-lg font-normal text-neutral-800 mb-4">
                  {dictionary.experiencePage.free_entry}
                </h3>
                
                <form onSubmit={handleFreeEntrySubmit} className="space-y-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-semibold text-neutral-800">
                      {dictionary.experiencePage.first_name_placeholder}
                    </label>
                    <input 
                      type="text" 
                      id="firstName" 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-800 placeholder-neutral-500 focus:outline-none"
                      value={firstName}
                      onChange={(e) => {
                        const formatted = e.target.value
                          .split(" ")
                          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                          .join(" ");
                        setFirstName(formatted);
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-semibold text-neutral-800">
                      {dictionary.experiencePage.last_name_placeholder}
                    </label>
                    <input 
                      type="text" 
                      id="lastName" 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                      value={lastName}
                      onChange={(e) => {
                        const formatted = e.target.value
                          .split(" ")
                          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                          .join(" ");
                        setLastName(formatted);
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-neutral-800">
                      {dictionary.experiencePage.email_placeholder}
                    </label>
                    <input 
                      type="email" 
                      name="email"
                      id="email" 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  {/* Display a message to the user */}
                  {formMessage.text && (
                    <p className={`mb-4 text-sm font-semibold ${formMessage.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
                      {formMessage.text}
                    </p>
                  )}
                  <div>
                    <button 
                      type="submit" 
                      className="w-full flex justify-center py-2 px-4 text-sm font-medium text-white bg-neutral-950 hover:bg-neutral-800 focus:outline-none cursor-pointer"
                    >
                      {dictionary.experiencePage.enter_button}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      )}

      <Footer dictionary={dictionary.footer} locale={locale}/>
    </>
  );
}