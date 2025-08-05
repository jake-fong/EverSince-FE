// src/app/[locale]/account/accountView.tsx
'use client';

import { useState } from 'react';
import Nav from '../../components/navigation/nav';
import Footer from '../../components/footer/footer';
import { Locale } from '../../lib/locale';
import { useRouter } from 'next/navigation';
import { Dictionary } from '../../lib/dictionaries'; // Import Dictionary type here

// Define a placeholder interface for user data
interface UserData {
  id: string;
  name: string;
  email: string;
}

interface AccountClientWrapperProps {
  dictionary: Dictionary; // Changed from any to Dictionary
  userData: UserData;
  locale: Locale;
}

export default function AccountView({ dictionary, userData, locale }: AccountClientWrapperProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    // In a real application, you would:
    // 1. Clear authentication tokens (e.g., from localStorage, cookies)
    // 2. Make an API call to your backend to invalidate the session
    // 3. Clear any client-side user state (e.g., from a global auth context)

    // For now, just simulate a delay and redirect
    setTimeout(() => {
      console.log('User logged out (simulated)');
      setIsLoggingOut(false);
      router.push(`/${locale}/login`);
    }, 1000);
  };

  return (
    <>
      <Nav dictionary={dictionary.navigation} locale={locale} />
      <main className="container mx-auto px-4 py-8 min-h-screen">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          {dictionary.accountPage.welcomeMessage} {userData.name}!
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Profile Information */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">{dictionary.accountPage.profileInformation}</h2>
            <div className="space-y-3 text-gray-700">
              <p><strong>{dictionary.accountPage.userId}:</strong> {userData.id}</p>
              <p><strong>{dictionary.accountPage.name}:</strong> {userData.name}</p>
              <p><strong>{dictionary.accountPage.email}:</strong> {userData.email}</p>
              {/* Add more profile fields here */}
            </div>
          </div>

          {/* Order History (Placeholder) */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">{dictionary.accountPage.orderHistory}</h2>
            <p className="text-gray-700">{dictionary.accountPage.noOrdersYet}</p>
            {/* In a real app, you'd map through user.orders to display them */}
          </div>

          {/* Settings (Placeholder) */}
          <div className="bg-white p-6 rounded-lg shadow-md col-span-1 md:col-span-2">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">{dictionary.accountPage.settings}</h2>
            <ul className="space-y-2 text-gray-700">
              <li><a href="#" className="text-blue-600 hover:underline">{dictionary.accountPage.changePassword}</a></li>
              <li><a href="#" className="text-blue-600 hover:underline">{dictionary.accountPage.manageAddresses}</a></li>
              {/* Add more settings options */}
            </ul>
          </div>
        </div>

        {/* Logout Button */}
        <div className="mt-8 text-center">
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="bg-red-600 text-white py-3 px-8 rounded-lg text-lg font-semibold hover:bg-red-700 transition-colors duration-200 disabled:opacity-50"
          >
            {isLoggingOut ? dictionary.accountPage.loggingOut : dictionary.accountPage.logout}
          </button>
        </div>
      </main>
      <Footer dictionary={dictionary.footer} locale={locale}/>
    </>
  );
}