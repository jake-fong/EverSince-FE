'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import { Experience } from '@/app/core/types';
import { Locale } from '@/lib/locale';
import CountdownTimer from './CountdownTimer';

interface UpcomingExperienceViewProps {
    experienceData: Experience;
    locale: Locale;
    dictionary: {
      experiencePage: {
        landing_page_cover_alt: string;
        coming_soon: string;
        coming_soon_text: string;
        coming_soon_form_heading: string;
        launching_in: string;
        first_name_placeholder: string;
        last_name_placeholder: string;
        email_placeholder: string;
        notify_me_button: string;
        success: string;
        success_message: string;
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

    const formData = new FormData(event.currentTarget);
    const currentEmail = formData.get('email');
    const signupSource = experienceData.title;
    const signupUrl = window.location.href;

    if (!currentEmail || !firstName || !lastName) {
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
          email: currentEmail,
          firstName,
          lastName,
          locale: locale,
          signupSource,
          signupUrl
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

  const landingImage = experienceData.landingPageImage;
  const startDate = experienceData.sweepstakesPricing?.startDate;

  return (
    <div className="relative w-full h-screen max-h-[720px]">
        <Image
            src={landingImage?.url ?? '/images/default-banner.jpg'}
            alt={landingImage?.alternativeText || expDict.landing_page_cover_alt}
            fill
            className="object-cover"
            priority
        />
        <div className="relative z-10 h-full w-full flex flex-col items-center justify-end gap-8 p-4 text-center sm:p-8 lg:flex-row lg:justify-between lg:p-12 lg:text-left xl:p-24">
            <div className="w-full lg:w-1/2">
                <div className="text-3xl font-base text-white sm:text-4xl mb-4">
                    {experienceData.landingPageHeading ? <BlocksRenderer content={experienceData.landingPageHeading} /> : <h1>{expDict.coming_soon}</h1>}
                </div>
                <div className="prose prose-invert max-w-none text-base font-medium leading-tight text-white mb-8">
                    {experienceData.landingPageText ? <BlocksRenderer content={experienceData.landingPageText} /> : <p>{expDict.coming_soon_text}</p>}
                </div>
            </div>
            <div className="w-full max-w-md bg-neutral-100 p-6 text-center text-black shadow-xl sm:p-8 lg:min-w-[450px] lg:py-12">
                <h1 className="text-base text-center mb-4">{expDict.coming_soon_form_heading}</h1>
                {startDate && (
                    <div className='mb-8'>
                    <div className="mb-4 text-sm text-left">{expDict.launching_in}</div>
                    <CountdownTimer targetDate={startDate} dictionary={expDict.countdown} size="large" />
                    </div>
                )}
                {isSubscribed ? (
                    <div className="p-8 text-center">
                    <h2 className="text-2xl font-bold mb-4">{expDict.success}</h2>
                    <p>{expDict.success_message}</p>
                    </div>
                ) : (
                  <form onSubmit={handleNotifySubmit} className="w-full">
                    <div className="flex w-full flex-col gap-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:gap-x-4">
                        <input 
                          id="firstName-signup" 
                          type="text" 
                          name="firstName" 
                          required placeholder={expDict.first_name_placeholder}
                          className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                        />
                        <input 
                          id="lastName-signup" 
                          type="text" 
                          name="lastName" 
                          required placeholder={expDict.last_name_placeholder} 
                          className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                        />
                      </div>
                      <input 
                        id="email-signup" 
                        type="email" 
                        name="email" 
                        required placeholder={expDict.email_placeholder} 
                        className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {formMessage.text && (
                        <p className={`text-center text-sm font-semibold ${formMessage.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                          {formMessage.text}
                        </p>
                      )}
                      <button 
                        type="submit" 
                        className="mx-auto w-32 cursor-pointer bg-black px-8 py-3 text-sm font-medium text-white">
                          {expDict.notify_me_button}
                      </button>
                    </div>
                  </form>
                )}
            </div>
        </div>
    </div>
  );
}