'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { type Dictionary } from '../../../lib/dictionaries';
import { type Locale } from '../../../lib/locale';
import { useAuth } from '../../../../context/authContext';
import AuthNav from '../../../components/navigation/authNav';
import AuthFooter from '../../../components/footer/authFooter';
import MagicLinkAuthForm from '../../../components/auth/magicForm';

export default function LoginView({ 
  dictionary, 
  locale 
}: { 
  dictionary: Dictionary, 
  locale: Locale 
}) {
  const router = useRouter();
  const { login, isLoggedIn, isAuthLoaded } = useAuth();
  const [activeTab, setActiveTab] = useState<'magic' | 'password'>('magic');
  const [email, setEmail] = useState(''); // Keep for password tab
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [magicLinkMessage, setMagicLinkMessage] = useState<string | null>(null);
  const [magicLinkMessageType, setMagicLinkMessageType] = useState<'success' | 'error' | ''>('');

  // useEffect for redirect after full login
  useEffect(() => {
    if (isAuthLoaded && isLoggedIn) {
      console.log("LoginView: User logged in. Redirecting to homepage.");
      router.replace(`/${locale}`);
    }
  }, [isLoggedIn, isAuthLoaded, router, locale]);

  // Callbacks for MagicLinkAuthForm
  const handleMagicFormAttempt = () => {
    setLoading(true);
    setError(null); // Clear overall error
    setMagicLinkMessage(null); // Clear magic link specific message
    setMagicLinkMessageType('');
  };

  // Now receives didToken (if immediate) and a message
  const handleMagicFormSuccess = async (didToken: string | null, message: string) => {
    setLoading(true);
    setMagicLinkMessage(message);
    setMagicLinkMessageType('success');
    
    if (didToken) {
        console.log("LoginView: Magic returned DID Token immediately. Authenticating with backend...");
        
        try {
            const res = await fetch('/api/auth/magic-link', { //
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${didToken}`,
                },
                body: JSON.stringify({ locale }),
            });

            if (!res.ok) {
                const { message: backendErrorMessage } = await res.json();
                throw new Error(backendErrorMessage || 'Authentication with server failed.');
            }

            const { jwt, user } = await res.json();
            login(jwt, user);
            setMagicLinkMessage("Successfully logged in!");
        } catch (backendError: unknown) {
            console.error("LoginView: Backend authentication failed after Magic DID Token:", backendError);
            if (backendError instanceof Error) {
              setError(backendError.message);
            } else {
              setError('Login failed after magic link.');
            }
          } finally {
            setLoading(false);
        }
    } else {
        // No didToken immediately means Magic redirected the browser to its hosted page,
        // or the user needs to check email. Just show the message.
        setLoading(false); // Stop loading, as browser is redirecting or user needs to check email.
    }
  };

  const handleMagicFormError = (errorMessage: string) => {
    setError(errorMessage); // Set overall error from MagicLinkAuthForm
    setMagicLinkMessageType('error');
    setLoading(false); // Stop general loading indicator
  };

  // --- Password Login Handler (remains largely the same) ---
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password) {
      setError(dictionary.login_page.error_email_password_required);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || dictionary.login_page.error_login_failed);
        return;
      }

      login(data.jwt, data.user);
      // Redirect is handled by the useEffect above for consistency.

    } catch (err: unknown) {
      console.error('Password login error:', err);
      if (err instanceof Error) {
          setError(err.message || dictionary.login_page.error_unexpected);
      } else {
          setError(dictionary.login_page.error_unexpected);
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
          <div className="w-full max-w-md p-8 space-y-6 bg-neutral-100 shadow-xl">
            <div className="w-full text-center">
              <Image
                src="/logo/logo-dark.png"
                alt='Logo'
                height={50}
                width={50}
                className='mx-auto'
              />
              <h2 className="text-2xl font-normal text-neutral-800">{dictionary.login_page.title}</h2>
              <p className="text-sm font-medium text-neutral-600">{dictionary.login_page.subtitle}</p>
            </div>
            <div className="flex border-b border-neutral-300 mb-6">
              <button
                className={`flex-1 py-2 text-sm focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${activeTab === 'magic' ? 'border-b-2 border-[#A09167] text-[#A09167]' : 'text-neutral-500 hover:text-neutral-900'}`}
                onClick={() => setActiveTab('magic')}
              >
                {dictionary.login_page.tab_magic_link}
              </button>
              <button
                className={`flex-1 py-2 text-sm focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${activeTab === 'password' ? 'border-b-2 border-[#A09167] text-[#A09167]' : 'text-neutral-500 hover:text-neutral-900'}`}
                onClick={() => setActiveTab('password')}
              >
                {dictionary.login_page.tab_password}
              </button>
            </div>

            {activeTab === 'magic' && (
              <>
                <MagicLinkAuthForm
                  dictionary={dictionary.login_page}
                  locale={locale}
                  onLoginAttempt={handleMagicFormAttempt}
                  onSuccess={handleMagicFormSuccess} // Pass the modified success handler
                  onError={handleMagicFormError}
                  inputTextColorClass="text-neutral-900"
                  labelTextColorClass="text-neutral-600"
                />
                {magicLinkMessage && ( // Display message from MagicLinkAuthForm
                  <p className={`text-sm ${magicLinkMessageType === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                    {magicLinkMessage}
                  </p>
                )}
                {error && magicLinkMessageType !== 'error' && <p className="text-sm text-red-400">{error}</p>}
              </>
            )}

            {activeTab === 'password' && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label htmlFor="passwordEmail" className="block text-sm font-medium text-neutral-600">{dictionary.login_page.email_label}</label>
                  <input id="passwordEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none" suppressHydrationWarning />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-neutral-600">{dictionary.login_page.password_label}</label>
                    <a href="#" className="text-xs font-normal text-[#A09167]/90 hover:text-[#A09167]">{dictionary.login_page.forgot_password}</a>
                  </div>
                  <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none" suppressHydrationWarning />
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                <div>
                  <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium text-white bg-[#A09167]/90 hover:bg-[#A09167] focus:outline-none disabled:opacity-50 cursor-pointer">
                    {loading ? dictionary.login_page.logging_in_button : dictionary.login_page.submit_button}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'password' && (
              <p className="text-sm text-center text-neutral-600">
                {dictionary.login_page.no_account_prompt}{' '}
                <Link href={`/${locale}/auth/register`} className="font-medium text-[#A09167]/90 hover:text-[#A09167] cursor-pointer">
                  {dictionary.login_page.sign_up_link}
                </Link>
              </p>
            )}
          </div>
        </div>
        <AuthFooter />
      </div>
    </main>
  );
}