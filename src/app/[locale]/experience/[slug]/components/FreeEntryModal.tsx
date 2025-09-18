'use client';

import { useState, FormEvent } from 'react';
import { Experience } from '@/app/core/types';
import { Locale } from '@/lib/locale';

interface FreeEntryModalProps {
    experienceData: Experience;
    locale: Locale;
    onClose: () => void;
    dictionary: {
      experiencePage: {
        free_entry: string;
        first_name_placeholder: string;
        last_name_placeholder: string;
        email_placeholder: string;
        enter_button: string;
      }
    };
}

export default function FreeEntryModal({ dictionary, experienceData, locale, onClose }: FreeEntryModalProps) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [formMessage, setFormMessage] = useState({ text: '', type: '' });
    const expDict = dictionary.experiencePage;

    const handleFreeEntrySubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
        if (!strapiUrl) {
          setFormMessage({ text: 'API URL is not configured.', type: 'error' });
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          setFormMessage({ text: 'Please enter a valid email address.', type: 'error' });
          return;
        }

        try {
            const checkResponse = await fetch(`${strapiUrl}/api/free-entries?filters[email][$eqi]=${email}&filters[slug][$eq]=${experienceData.slug}`);
            const existingData = await checkResponse.json();

            if (existingData.data && existingData.data.length > 0) {
                setFormMessage({ text: 'This email has already been used for a free entry.', type: 'error' });
                return;
            }

            const createResponse = await fetch(`${strapiUrl}/api/free-entries`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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

            if (!createResponse.ok) {
                const errorData = await createResponse.json();
                throw new Error(errorData.error?.message || 'Failed to submit free entry.');
            }

            setFormMessage({ text: 'Your free entry has been submitted successfully!', type: 'success' });
            setTimeout(() => {
              onClose();
            }, 2000);

        } catch (error: unknown) {
            let errorMessage = 'An unexpected error occurred.';
            if (error instanceof Error) {
                errorMessage = error.message;
            }
            setFormMessage({ text: errorMessage, type: 'error' });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
            <div className="bg-white p-8 rounded-lg shadow-xl relative w-full max-w-lg mx-4 sm:mx-0" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-neutral-950 hover:text-neutral-800 cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                <h3 className="text-lg font-normal text-neutral-800 mb-4">{expDict.free_entry}</h3>
                
                <form onSubmit={handleFreeEntrySubmit} className="space-y-4">
                  <div>
                    <label htmlFor="firstName-free" className="block text-sm font-semibold text-neutral-800">{expDict.first_name_placeholder}</label>
                    <input 
                      type="text" 
                      id="firstName-free" 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-800 placeholder-neutral-500 focus:outline-none"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName-free" className="block text-sm font-semibold text-neutral-800">{expDict.last_name_placeholder}</label>
                    <input 
                      type="text" 
                      id="lastName-free" 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email-free" className="block text-sm font-semibold text-neutral-800">{expDict.email_placeholder}</label>
                    <input 
                      type="email" 
                      name="email"
                      id="email-free" 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  {formMessage.text && (
                    <p className={`mb-4 text-sm font-semibold text-center ${formMessage.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
                      {formMessage.text}
                    </p>
                  )}
                  <div>
                    <button type="submit" className="w-full flex justify-center py-2 px-4 text-sm font-medium text-white bg-neutral-950 hover:bg-neutral-800 focus:outline-none cursor-pointer">
                      {expDict.enter_button}
                    </button>
                  </div>
                </form>
            </div>
        </div>
    );
}