'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { type Dictionary } from '@/app/lib/dictionaries';
import { type Locale } from '@/app/lib/locale';
import AuthNav from '@/app/components/navigation/authNav';
import AuthFooter from '@/app/components/footer/authFooter';

export default function ForgotView({ 
  dictionary, 
  locale 
}: { 
  dictionary: Dictionary, 
  locale: Locale 
}) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (!email) {
      setError(dictionary.forgot_password_page.error_email_required);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || dictionary.forgot_password_page.error_reset_failed);
        return;
      }
      
      setMessage(data.message || dictionary.forgot_password_page.success_message);

    } catch (err: unknown) {
      console.error('Forgot password error:', err);
      if (err instanceof Error) {
          setError(err.message || dictionary.forgot_password_page.error_unexpected);
      } else {
          setError(dictionary.forgot_password_page.error_unexpected);
      }
    } finally {
        setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      <div className="absolute inset-0 z-0">
        <video
          className="w-full h-full object-cover"
          src="/videos/desktop-background.mp4"
          autoPlay
          loop
          muted
          playsInline
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        
        <AuthNav locale={locale} />
        
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 sm:p-8 space-y-6 bg-neutral-100 shadow-xl">
            <div className="w-full text-center">
              <Image
                src="/logo/logo-dark.png"
                alt='Logo'
                height={50}
                width={50}
                className='mx-auto'
              />
              <h2 className="mt-4 text-xl sm:text-2xl font-normal text-neutral-800">{dictionary.forgot_password_page.title}</h2>
              <p className="text-xs sm:text-sm font-medium text-neutral-600">{dictionary.forgot_password_page.subtitle}</p>
            </div>

            {message ? (
              <p className="text-sm text-center text-green-600">{message}</p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-neutral-600">{dictionary.forgot_password_page.email_label}</label>
                  <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none" suppressHydrationWarning />
                </div>
  
                {error && <p className="text-sm text-red-400">{error}</p>}
                
                <div>
                  <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium text-white bg-[#A09167]/90 hover:bg-[#A09167] focus:outline-none disabled:opacity-50 cursor-pointer">
                    {loading ? dictionary.forgot_password_page.loading_button : dictionary.forgot_password_page.submit_button}
                  </button>
                </div>
              </form>
            )}

            <p className="text-xs sm:text-sm text-center text-neutral-600">
              <Link href={`/${locale}/auth/login`} className="font-medium text-[#A09167]/90 hover:text-[#A09167] cursor-pointer">
                {dictionary.forgot_password_page.back_to_login}
              </Link>
            </p>
          </div>
        </div>
        <AuthFooter />
      </div>
    </main>
  );
}