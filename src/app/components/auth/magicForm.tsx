// src/app/components/auth/MagicLinkAuthForm.tsx
'use client';

import { useState } from 'react';
import { Magic } from 'magic-sdk'; // Directly import Magic here for creation
import { Locale } from '../../lib/locale';
import { useAuth } from '../../../context/authContext'; // Used to suppress TS warning

interface MagicSDKError extends Error {
  code?: number;
}

// Helper function to create a Magic instance for this component
const createMagic = (key?: string) => {
  if (typeof window !== "undefined" && key) {
    return new Magic(key);
  }
  if (typeof window !== "undefined" && !key) {
    console.error(
      "Magic SDK: Publishable API Key is missing or undefined. Ensure NEXT_PUBLIC_MAGIC_PUBLISHABLE_KEY is set."
    );
  }
  return null;
};

// The 'magic' instance used by this component.
// It's crucial this instance is created consistently.
const magic = createMagic(process.env.NEXT_PUBLIC_MAGIC_PUBLISHABLE_KEY); //

interface MagicLinkAuthFormDictionary {
  email_label: string;
  magic_sending_button: string;
  magic_submit_button: string;
  error_email_required_magic: string;
  error_unexpected: string;
  magic_link_sent_success: string;
}

interface MagicLinkAuthFormProps {
  dictionary: MagicLinkAuthFormDictionary;
  currentLocale: Locale; // Passed but not directly used in this component's logic, useful for consistency
  onLoginAttempt?: () => void;
  // Modified onSuccess:
  // - didToken: string | null -- will be null if Magic redirects to its hosted page,
  //                             or a string if Magic gives it back directly (e.g., existing session)
  // - message: string -- to give feedback to the parent (e.g., "Email sent!" or "Logging in...")
  onSuccess: (didToken: string | null, message: string) => void;
  onError: (errorMessage: string) => void;
  inputTextColorClass?: string;
  labelTextColorClass?: string;
}

export default function MagicLinkAuthForm({
  dictionary,
  currentLocale,
  onLoginAttempt,
  onSuccess, // Renamed to clarify its role
  onError,
  inputTextColorClass = 'text-gray-800',
  labelTextColorClass = 'text-gray-700',
}: MagicLinkAuthFormProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const {} = useAuth(); // Keep this to suppress 'useAuth' warning

  const handleMagicLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    onLoginAttempt?.();
    setLoading(true);
    onError(''); // Clear previous errors
    console.log("MagicLinkAuthForm: handleMagicLogin triggered for email:", email);

    if (!email) {
      onError(dictionary.error_email_required_magic || 'Email is required.');
      setLoading(false);
      return;
    }

    if (!magic) { // Check the top-level 'magic' instance
      onError('Magic.js SDK is not initialized. Please contact support.');
      setLoading(false);
      console.error("MagicLinkAuthForm Error: Top-level 'magic' instance is null.");
      return;
    }

    try {
      console.log("MagicLinkAuthForm Debug: Calling magic.auth.loginWithMagicLink...");
      // This call will either:
      // 1. Redirect the browser to Magic's hosted page (most common for new sessions/cold start).
      //    In this case, the promise resolves to null/undefined or the redirect happens before it resolves in *this* context.
      // 2. Return a didToken immediately (if user is already authenticated with Magic on this device).
      const didToken = await magic.auth.loginWithMagicLink({ email }); //
      
      console.log("MagicLinkAuthForm Debug: magic.auth.loginWithMagicLink returned:", didToken ? "a DID Token" : "null (redirect to Magic page)");

      if (didToken) {
        // Scenario 2: Magic returned a token immediately (e.g., existing session)
        onSuccess(didToken, 'Logging you in...');
      } else {
        // Scenario 1: Magic initiated a redirect to its hosted page for email check
        // This line will only be reached if the browser wasn't redirected immediately by Magic,
        // but the email sending process was initiated. In practice, for a full redirect
        // by Magic, this code after 'await' might not even run before the page unmounts.
        // However, it's good to have as a fallback or for non-redirect scenarios.
        onSuccess(null, dictionary.magic_link_sent_success || 'Magic link sent! Check your email to complete login.');
      }

    } catch (err: unknown) {
      console.error('MagicLinkAuthForm Error: An error occurred during magic link login:', err);
      if (err instanceof Error) {
        const magicError = err as MagicSDKError;
        if (magicError.code === -10002) {
          onError('Login cancelled. Did you close the Magic login window?');
        } else {
          onError(magicError.message || dictionary.error_unexpected);
        }
      } else {
        onError(dictionary.error_unexpected);
      }
    } finally {
      setLoading(false);
      console.log("MagicLinkAuthForm Debug: handleMagicLogin function completed.");
    }
  };

  return (
    <form onSubmit={handleMagicLogin} className="space-y-6">
      <div>
        <label htmlFor="magicEmail" className={`block text-sm font-medium ${labelTextColorClass}`}>
          {dictionary.email_label}
        </label>
        <input
          id="magicEmail"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
          className={`
            mt-1 block w-full px-3 py-2 bg-white/20 border border-gray-400
            placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400
            ${inputTextColorClass}
          `}
          suppressHydrationWarning
        />
      </div>
      <div>
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 cursor-pointer"
        >
          {loading ? dictionary.magic_sending_button : dictionary.magic_submit_button}
        </button>
      </div>
    </form>
  );
}