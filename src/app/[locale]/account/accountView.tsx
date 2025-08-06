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
      edit_button: string;
      save_button: string;
      cancel_button: string;
    };
    navigation: {
      experiences: string;
      sweepstakes: string;
      fixed_price: string;
      categories: string;
      locations: string;
      account: string;
      login: string;
      logout: string;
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
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: userData.firstName || '',
    lastName: userData.lastName || '',
    username: userData.username || '',
    email: userData.email || '',
  });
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setFormData({
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      username: userData.username || '',
      email: userData.email || '',
    });
  };

  const handleSaveProfile = () => {
    // In a real app, you would make an API call here to update the user data.
    console.log('Saving profile data:', formData);
    // For now, we'll just optimistically update the UI.
    // You might want to update the user context as well.
    setIsEditing(false);
  };

  if (!isAuthLoaded) {
    return <div>Loading...</div>;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'password':
        return (
          <div>
            <h1 className="text-base font-normal mb-4 text-neutral-800">{accDict.changePassword}</h1>
            <form className="space-y-4">
              <input
                type="password"
                placeholder={accDict.current_password_placeholder}
                className="w-full p-3 text-sm border border-neutral-300"
              />
              <input
                type="password"
                placeholder={accDict.new_password_placeholder}
                className="w-full p-3 text-sm border border-neutral-300"
              />
              <input
                type="password"
                placeholder={accDict.confirm_password_placeholder}
                className="w-full p-3 text-sm border border-neutral-300"
              />
              <button
                type="submit"
                className=" text-white py-3 px-6 text-sm font-medium bg-[#A09167]/90 hover:bg-[#A09167]"
              >
                {accDict.update_password_button}
              </button>
            </form>
          </div>
        );
      case 'purchases':
        return (
          <div>
            <h2 className="text-base font-normal mb-4 text-neutral-800">{accDict.orderHistory}</h2>
            <p className="text-sm text-neutral-700">{accDict.noOrdersYet}</p>
          </div>
        );
      case 'profile':
      default:
        return (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-base font-normal text-neutral-800">{accDict.profileInformation}</h1>
              {!isEditing && (
                <button onClick={() => setIsEditing(true)} className="text-[#A09167] text-sm hover:underline cursor-pointer">
                  {accDict.edit_button}
                </button>
              )}
            </div>
            <form>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700">{accDict.firstName}</label>
                  <input
                    type="text"
                    name="firstName"
                    value={isEditing ? formData.firstName : userData.firstName || ''}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700">{accDict.lastName}</label>
                  <input
                    type="text"
                    name="lastName"
                    value={isEditing ? formData.lastName : userData.lastName || ''}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"
                  />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">{accDict.username}</label>
                    <input 
                      type="text" 
                      name="username"
                      value={isEditing ? formData.username : userData.username} 
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"
                    />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700">{accDict.email}</label>
                  <input 
                    type="email" 
                    name="email"
                    value={isEditing ? formData.email : userData.email} 
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"
                  />
                </div>
                {userData.affiliateCode && (
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-neutral-700">{accDict.affiliateCode}</label>
                      <input type="text" value={userData.affiliateCode} disabled className="mt-1 w-full p-3 border border-neutral-300 bg-neutral-100"/>
                    </div>
                )}
              </div>
              {isEditing && (
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={handleSaveProfile} className=" text-white py-3 px-6 font-semibold bg-[#A09167]/90 hover:bg-[#A09167] cursor-pointer">
                    {accDict.save_button}
                  </button>
                  <button type="button" onClick={handleCancelEdit} className="bg-neutral-200 text-neutral-700 py-3 px-6 font-semibold hover:bg-neutral-300 cursor-pointer">
                    {accDict.cancel_button}
                  </button>
                </div>
              )}
            </form>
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
          {/* Top section with tabs */}
          <div>
            <div className="border-b border-neutral-200 mb-6">
              <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                {tabs.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as ActiveTab)}
                    className={`${
                      activeTab === tab.key
                        ? 'border-[#A09167] text-[#A09167]'
                        : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm cursor-pointer`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content (this part will grow) */}
          <div className="flex-grow">
            {renderTabContent()}
          </div>

          {/* Logout Button (this will be pushed to the bottom) */}
          <div className="pt-6 border-t border-neutral-200 text-center">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="bg-black text-white py-3 px-8 text-sm font-medium disabled:opacity-50 cursor-pointer"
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
