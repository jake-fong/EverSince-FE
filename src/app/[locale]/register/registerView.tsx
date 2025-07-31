'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LoginNav from '../../components/navigation/loginNav'; // Assuming LoginNav is used for auth pages
import LoginFooter from '../../components/footer/loginFooter'; // Assuming LoginFooter is used for auth pages
import { type Dictionary } from '../../lib/dictionaries';
import { type Locale } from '../../lib/locale';

interface RegisterViewProps {
  dictionary: Dictionary;
  currentLocale: Locale;
}

export default function RegisterView({ dictionary, currentLocale }: RegisterViewProps) {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Basic client-side validation
  const validateForm = () => {
    if (!email || !password || !confirmPassword) {
      setError(dictionary.register_page.error_all_fields_required);
      return false;
    }
    if (password.length < 6) {
      setError(dictionary.register_page.error_password_length);
      return false;
    }
    if (password !== confirmPassword) {
      setError(dictionary.register_page.error_passwords_match);
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError(dictionary.register_page.error_invalid_email);
      return false;
    }
    setError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
  
    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Send registration data to your Next.js API route
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || dictionary.register_page.error_registration_failed);
        return;
      }

      router.push(`/${currentLocale}/register/success`);

    } catch (err: unknown) {
      console.error('Network or unexpected error during registration:', err);
      setError((err instanceof Error ? err.message : dictionary.register_page.error_unexpected) || dictionary.register_page.error_unexpected);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      {/* Video Background Layer - Copied from LoginView */}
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

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <LoginNav currentLocale={currentLocale} />

        {/* Centering container for the form */}
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="w-full max-w-md p-8 space-y-6 bg-white/10 backdrop-blur-md shadow-xl">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-white">{dictionary.register_page.title}</h1>
              <p className="mt-2 text-gray-200">{dictionary.register_page.subtitle}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-200">
                  {dictionary.register_page.email_label}
                </label>
                <input
                  type="email"
                  id="email"
                  className="mt-1 block w-full px-3 py-2 bg-white/20 border border-gray-400 text-white placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  suppressHydrationWarning
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-200">
                  {dictionary.register_page.password_label}
                </label>
                <input
                  type="password"
                  id="password"
                  className="mt-1 block w-full px-3 py-2 bg-white/20 border border-gray-400 text-white placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  suppressHydrationWarning
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-200">
                  {dictionary.register_page.confirm_password_label}
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  className="mt-1 block w-full px-3 py-2 bg-white/20 border border-gray-400 text-white placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  suppressHydrationWarning
                />
              </div>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? dictionary.register_page.registering_button : dictionary.register_page.submit_button}
                </button>
              </div>
            </form>

            <p className="text-sm text-center text-gray-300">
              {dictionary.register_page.already_account_prompt}{' '}
              <Link href={`/${currentLocale}/login`} className="font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer">
                {dictionary.register_page.login_link}
              </Link>
            </p>
          </div>
        </div>
        <LoginFooter />
      </div>
    </main>
  );
}