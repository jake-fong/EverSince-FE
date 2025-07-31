// src/app/[locale]/login/loginView.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
// Removed direct Magic import as it's now internal to MagicLinkAuthForm
import LoginNav from '../../components/navigation/loginNav';
import LoginFooter from '../../components/footer/loginFooter';
import { type Dictionary } from '../../lib/dictionaries';
import { type Locale } from '../../lib/locale';
import { useAuth } from '../../../context/authContext';

// Import the new MagicLinkAuthForm component
import MagicLinkAuthForm from '../../components/auth/magicForm'; //

export default function LoginView({ 
  dictionary, 
  currentLocale 
}: { 
  dictionary: Dictionary, 
  currentLocale: Locale 
}) {
  const router = useRouter();
  const { login, isLoggedIn, isAuthLoaded } = useAuth(); // Destructure isLoggedIn and isAuthLoaded

  const [activeTab, setActiveTab] = useState<'magic' | 'password'>('magic');
  const [email, setEmail] = useState(''); // Keep for password tab
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [magicLinkMessage, setMagicLinkMessage] = useState<string | null>(null); // For messages from MagicLinkAuthForm
  const [magicLinkMessageType, setMagicLinkMessageType] = useState<'success' | 'error' | ''>('');

  // No direct Magic instance creation here

  // --- useEffect for redirect after full login (to homepage) ---
  useEffect(() => {
    if (isAuthLoaded && isLoggedIn) {
      console.log("LoginView: User logged in. Redirecting to homepage.");
      router.replace(`/${currentLocale}`);
    }
  }, [isLoggedIn, isAuthLoaded, router, currentLocale]);

  // --- Callbacks for MagicLinkAuthForm ---
  const handleMagicFormAttempt = () => {
    setLoading(true);
    setError(null); // Clear overall error
    setMagicLinkMessage(null); // Clear magic link specific message
    setMagicLinkMessageType('');
  };

  // Modified: Now receives didToken (if immediate) and a message
  const handleMagicFormSuccess = async (didToken: string | null, message: string) => {
    setLoading(true); // Keep loading while we process
    setMagicLinkMessage(message); // Display message from MagicLinkAuthForm
    setMagicLinkMessageType('success');
    
    if (didToken) {
        console.log("LoginView: Magic returned DID Token immediately. Authenticating with backend...");
        // Authenticate with your backend using the DID Token
        try {
            const res = await fetch('/api/auth/magic-link', { //
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${didToken}`,
                },
            });

            if (!res.ok) {
                const { message: backendErrorMessage } = await res.json();
                throw new Error(backendErrorMessage || 'Authentication with server failed.');
            }

            const { jwt, user } = await res.json(); //
            login(jwt, user); // Log in to AuthContext
            // Redirect is handled by the useEffect above.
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
        <div className="absolute inset-0 bg-black/50" />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
        
        <LoginNav currentLocale={currentLocale} />
        
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="w-full max-w-md p-8 space-y-6 bg-white/10 backdrop-blur-md shadow-lg rounded-lg">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-white">{dictionary.login_page.title}</h1>
              <p className="mt-2 text-gray-200">{dictionary.login_page.subtitle}</p>
            </div>
            <div className="flex border-b border-gray-700 mb-6">
              <button
                className={`flex-1 py-2 text-sm focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${activeTab === 'magic' ? 'border-b-2 border-indigo-400 text-white' : 'text-gray-400 hover:text-gray-200'}`}
                onClick={() => setActiveTab('magic')}
              >
                {dictionary.login_page.tab_magic_link}
              </button>
              <button
                className={`flex-1 py-2 text-sm focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${activeTab === 'password' ? 'border-b-2 border-indigo-400 text-white' : 'text-gray-400 hover:text-gray-200'}`}
                onClick={() => setActiveTab('password')}
              >
                {dictionary.login_page.tab_password}
              </button>
            </div>

            {activeTab === 'magic' && (
              <>
                <MagicLinkAuthForm
                  dictionary={dictionary.login_page}
                  currentLocale={currentLocale}
                  onLoginAttempt={handleMagicFormAttempt}
                  onSuccess={handleMagicFormSuccess} // Pass the modified success handler
                  onError={handleMagicFormError}
                  inputTextColorClass="text-white"
                  labelTextColorClass="text-gray-200"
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
              <form onSubmit={handlePasswordLogin} className="space-y-6">
                <div>
                  <label htmlFor="passwordEmail" className="block text-sm font-medium text-gray-200">{dictionary.login_page.email_label}</label>
                  <input id="passwordEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white/20 border border-gray-400 text-white placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400" suppressHydrationWarning />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-200">{dictionary.login_page.password_label}</label>
                    <a href="#" className="text-sm font-medium text-indigo-400 hover:text-indigo-300">{dictionary.login_page.forgot_password}</a>
                  </div>
                  <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white/20 border border-gray-400 text-white placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400" suppressHydrationWarning />
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                <div>
                  <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 cursor-pointer">
                    {loading ? dictionary.login_page.logging_in_button : dictionary.login_page.submit_button}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'password' && (
              <p className="text-sm text-center text-gray-300">
                {dictionary.login_page.no_account_prompt}{' '}
                <Link href={`/${currentLocale}/register`} className="font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer">
                  {dictionary.login_page.sign_up_link}
                </Link>
              </p>
            )}
          </div>
        </div>
        <LoginFooter />
      </div>
    </main>
  );
}