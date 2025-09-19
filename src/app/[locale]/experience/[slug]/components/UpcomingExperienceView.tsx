'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import { Experience } from '@/app/core/types';
import { Locale } from '@/lib/locale';
// 1. Import the CountdownTimer component
import CountdownTimer from './CountdownTimer';

interface UpcomingExperienceViewProps {
    experienceData: Experience;
    locale: Locale;
    dictionary: {
      experiencePage: {
        first_name_placeholder: string;
        last_name_placeholder: string;
        email_placeholder: string;
        notify_me_button: string;
        success: string;
        success_message: string;
        launching_in: string;
        countdown: {
          days: string;
          hours: string;
          minutes: string;
          seconds: string;
          launching_soon: string;
        };
      }
    };
}

export default function UpcomingExperienceView({ experienceData, dictionary, locale }: UpcomingExperienceViewProps) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [formMessage, setFormMessage] = useState({ text: '', type: '' });
  const expDict = dictionary.experiencePage;

  const handleNotifySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!email || !firstName || !lastName) {
      setFormMessage({ text: 'Please fill out all fields.', type: 'error' });
      return;
    }

    try {
      const response = await fetch('/api/klaviyo-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            email, 
            firstName, 
            lastName, 
            locale, 
            signupSource: experienceData.title,
            signupUrl: window.location.href,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to subscribe.');
      }
      setIsSubscribed(true);

    } catch (error: unknown) {
      let errorMessage = 'An unexpected error occurred.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      setFormMessage({ text: errorMessage, type: 'error' });
    }
  };

  const heroData = experienceData.landingHero;
  const infoCards = experienceData.landingPage;
  // 3. Get the startDate for the timer
  const startDate = experienceData.sweepstakesPricing?.startDate;

  return (
    <div className="py-8">
      <div className="max-w-5xl mx-auto">
        
        {heroData?.landingHeroImage && (
          <div className="relative w-full overflow-hidden shadow-xl aspect-video">
            <Image
              src={heroData.landingHeroImage.url}
              alt={heroData.landingHeroImage.alternativeText || 'Hero banner image'}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        <div className="px-8 sm:px-24">
          <div className="bg-neutral-50 px-4 py-8 shadow-xl text-center relative z-10 -mt-8">
            {isSubscribed ? (
              <div>
                <h2 className="text-2xl font-serif text-neutral-800 mb-2">{expDict.success}</h2>
                <p className="text-neutral-600">{expDict.success_message}</p>
              </div>
            ) : (
              <>
                <div className="prose prose-stone max-w-2xl mx-auto text-center mb-6">
                  {heroData?.landingHeroTitle && (
                    <div className="text-2xl mb-2">
                      {heroData.landingHeroTitle}
                    </div>
                  )}
                  {heroData?.landingHeroText && (
                    <div className="text-sm">
                      {heroData.landingHeroText}
                    </div>
                  )}
                </div>

                {/* This entire block will only render if `startDate` exists */}
                {startDate && (
                  <div className='mb-6 max-w-xl mx-auto'>
                    <CountdownTimer 
                      targetDate={startDate} 
                      dictionary={expDict.countdown} 
                      size="large"
                    />
                  </div>
                )}

                <form onSubmit={handleNotifySubmit} className="flex flex-col gap-3 max-w-xl mx-auto">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      name="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder={expDict.first_name_placeholder}
                      required
                      className="flex-grow border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      name="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder={expDict.last_name_placeholder}
                      required
                      className="flex-grow border border-stone-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                    />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={expDict.email_placeholder}
                    required
                    className="w-full border border-stone-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-neutral-700 hover:bg-neutral-800 text-white text-sm font-medium px-6 py-3 cursor-pointer transition-colors"
                  >
                    {expDict.notify_me_button}
                  </button>
                </form>
                {formMessage.text && (
                  <p className={`mt-4 text-sm font-semibold ${formMessage.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
                    {formMessage.text}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        
        {/* Mapped Informational Cards */}
        <div className="px-8 sm:px-24 flex flex-col gap-4 mt-4">
            {infoCards && infoCards.map((card, index) => (
              <div
                key={card.id}
                className={`bg-neutral-50 p-6 shadow-xl flex flex-col md:flex-row gap-6 items-center ${
                  index % 2 !== 0 ? 'md:flex-row-reverse' : ''
                }`}
              >
                {/* Image Section */}
                {card.landingImage && (
                  <div className="w-full md:w-1/2 flex-shrink-0">
                    <Image
                      src={card.landingImage.url}
                      alt={card.landingImage.alternativeText || 'Informational image'}
                      width={400}
                      height={400}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                )}

                {/* Text Section */}
                <div className="w-full md:w-1/2 text-center md:text-left">
                  {/* These fields might need updating based on your final Strapi schema */}
                  <div className="text-xl">{/* card.landingInfoTitle */}</div>
                  <div className="prose prose-stone max-w-none text-sm">
                    <BlocksRenderer content={card.landingInfoText} />
                  </div>
                </div>
              </div>
            ))}
        </div>

      </div>
    </div>
  );
}