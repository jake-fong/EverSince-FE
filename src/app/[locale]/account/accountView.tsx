'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '../../components/navigation/nav';
import Footer from '../../components/footer/footer';
import { Locale } from '../../lib/locale';
import { useAuth } from '../../../context/authContext';

// This interface should match the data fetched in page.tsx
interface UserData {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  affiliateCode?: string;
}

// Define specific types for the dictionary prop for type safety
interface AccountProps {
  userData: UserData;
  dictionary: {
    accountPage: {
      welcomeMessage: string;
      profileInformation: string;
      orderHistory: string;
      settings: string;
      username: string;
      firstName: string;
      lastName: string;
      email: string;
      affiliateCode: string;
      noOrdersYet: string;
      changePassword: string;
      manageAddresses: string;
      logout: string;
      loggingOut: string;
      tab_profile: string;
      tab_password: string;
      tab_purchases: string;
      current_password_placeholder: string;
      new_password_placeholder: string;
      confirm_password_placeholder: string;
      update_password_button: string;
    };
    navigation: {
      experiences: string;
      sweepstakes: string;
      categories: string;
      locations: string;
      account: string;
      login: string;
      logout: string;
      fixed_price: string;
    };
    footer: {
      connect_with_us: string;
      need_help: string;
      experience: string;
      experiences: string;
      sweepstakes: string;
      fixed_price: string;
      categories: string;
      locations: string;
      aboutUs: string;
      eversince: string;
      press: string;
      impact: string;
      support: string;
      privacy: string;
      termsofuse: string;
      copyright_notice: string;
    };
  };
  locale: Locale;
}

type ActiveTab = 'profile' | 'password' | 'purchases';

export default function AccountView({ dictionary, userData, locale }: AccountProps) {
  const router = useRouter();
  const { logout, setUser, isAuthLoaded } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('profile');
  const accDict = dictionary.accountPage;

  useEffect(() => {
    if (userData) {
      setUser(userData);
    }
  }, [userData, setUser]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    router.push(`/${locale}/login`);
  };

  if (!isAuthLoaded) {
    return <div>Loading...</div>;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'password':
        return (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">{accDict.changePassword}</h2>
            <form className="space-y-4">
              <input
                type="password"
                placeholder={accDict.current_password_placeholder}
                className="w-full p-3 border border-gray-300"
              />
              <input
                type="password"
                placeholder={accDict.new_password_placeholder}
                className="w-full p-3 border border-gray-300"
              />
              <input
                type="password"
                placeholder={accDict.confirm_password_placeholder}
                className="w-full p-3 border border-gray-300"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white py-3 px-6 font-semibold hover:bg-blue-700"
              >
                {accDict.update_password_button}
              </button>
            </form>
          </div>
        );
      case 'purchases':
        return (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">{accDict.orderHistory}</h2>
            <p className="text-gray-700">{accDict.noOrdersYet}</p>
          </div>
        );
      case 'profile':
      default:
        return (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">{accDict.profileInformation}</h2>
            <div className="space-y-3 text-gray-700">
              <p><strong>{accDict.username}:</strong> {userData.username}</p>
              <p><strong>{accDict.firstName}:</strong> {userData.firstName || ''}</p>
              <p><strong>{accDict.lastName}:</strong> {userData.lastName || ''}</p>
              <p><strong>{accDict.email}:</strong> {userData.email}</p>
              <p><strong>{accDict.affiliateCode}:</strong> {userData.affiliateCode}</p>
            </div>
          </div>
        );
    }
  };

  const tabs = [
    { key: 'profile', label: accDict.tab_profile },
    { key: 'password', label: accDict.tab_password },
    { key: 'purchases', label: accDict.tab_purchases },
  ];

  return (
    <>
      <Nav dictionary={dictionary.navigation} locale={locale} />
      <main className="flex justify-center py-8 h-160">

        <div className="w-1/2 bg-white p-6 shadow-xl flex flex-col h-full">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as ActiveTab)}
                  className={`${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm cursor-pointer`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-grow">
            {renderTabContent()}
          </div>

          {/* Logout Button */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="bg-red-600 text-white py-3 px-8 text-sm font-semibold hover:bg-red-700 transition-colors duration-200 disabled:opacity-50 cursor-pointer"
            >
              {isLoggingOut ? accDict.loggingOut : accDict.logout}
            </button>
          </div>
        </div>
      </main>
      <Footer dictionary={dictionary.footer} locale={locale}/>
    </>
  );
}
