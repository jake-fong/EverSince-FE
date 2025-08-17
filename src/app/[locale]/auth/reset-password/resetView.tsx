'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { type Dictionary } from '@/app/lib/dictionaries';
import { type Locale } from '@/app/lib/locale';
import AuthNav from '@/app/components/navigation/authNav';
import AuthFooter from '@/app/components/footer/authFooter';

export default function ResetView({ 
  dictionary, 
  locale 
}: { 
  dictionary: Dictionary, 
  locale: Locale 
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);

  // Get the reset code from the URL on component mount
  useEffect(() => {
    const resetCode = searchParams.get('code');
    if (resetCode) {
      setCode(resetCode);
    } else {
      // If no code is present, redirect to the login page or show an error
      setError(dictionary.reset_password_page.error_invalid_link);
    }
  }, [searchParams, dictionary.reset_password_page.error_invalid_link]);

  /**
   * Handles the form submission for the password reset.
   * @param e The form event.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (!code) {
      setError(dictionary.reset_password_page.error_invalid_link);
      setLoading(false);
      return;
    }
    
    if (password !== passwordConfirmation) {
      setError(dictionary.reset_password_page.error_passwords_match);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, password, passwordConfirmation }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || dictionary.reset_password_page.error_reset_failed);
        return;
      }
      
      setMessage(data.message || dictionary.reset_password_page.success_message);
      // Redirect to login page after a delay
      setTimeout(() => {
        router.push(`/${locale}/auth/login`);
      }, 3000);

    } catch (err: unknown) {
      console.error('Reset password error:', err);
      if (err instanceof Error) {
          setError(err.message || dictionary.reset_password_page.error_unexpected);
      } else {
          setError(dictionary.reset_password_page.error_unexpected);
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
              <h2 className="mt-4 text-xl sm:text-2xl font-normal text-neutral-800">{dictionary.reset_password_page.title}</h2>
              <p className="text-xs sm:text-sm font-medium text-neutral-600">{dictionary.reset_password_page.subtitle}</p>
            </div>

            {code && !message ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-neutral-600">{dictionary.reset_password_page.new_password_label}</label>
                  <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none" suppressHydrationWarning />
                </div>
                <div>
                  <label htmlFor="passwordConfirmation" className="block text-sm font-medium text-neutral-600">{dictionary.reset_password_page.confirm_password_label}</label>
                  <input id="passwordConfirmation" type="password" required value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none" suppressHydrationWarning />
                </div>
  
                {error && <p className="text-sm text-red-400">{error}</p>}
                
                <div>
                  <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium text-white bg-[#A09167]/90 hover:bg-[#A09167] focus:outline-none disabled:opacity-50 cursor-pointer">
                    {loading ? dictionary.reset_password_page.loading_button : dictionary.reset_password_page.submit_button}
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-center text-red-400">{error}</p>
            )}

            {message && (
                <div className="space-y-4">
                  <p className="text-sm text-center text-green-600">{message}</p>
                  <p className="text-xs sm:text-sm text-center text-neutral-600">
                      <Link href={`/${locale}/auth/login`} className="font-medium text-[#A09167]/90 hover:text-[#A09167] cursor-pointer">
                          {dictionary.reset_password_page.back_to_login}
                      </Link>
                  </p>
                </div>
            )}
          </div>
        </div>
        <AuthFooter />
      </div>
    </main>
  );
}