'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '../../components/navigation/nav';
import Footer from '../../components/footer/footer';
import { Locale } from '../../../lib/locale';
import { useAuth } from '../../../context/authContext';

// This interface should matches the data returned by Strapi's /api/experiences
export interface OrderExperience {
  id: string;
  name: string;
  description: string;
  price: number;
  type: string;
  experienceDocumentId: string;
}

// This interface should matches the data returned by Strapi's /api/orders
export interface Order {
  id: number;
  orderId: string;
  transactionId: string;
  amount: number;
  experiences: OrderExperience[]; // Use the new, accurate type
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  createdAt: string; 
}

// This interface should match the data returned by Strapi's /api/users/me
interface UserData {
  id: number;
  username: string;
  email: string;
  confirmed: boolean;
  blocked: boolean;
  createdAt: string;
  updatedAt: string;
  firstName?: string;
  lastName?: string;
  referral_code?: {
    code: string;
  };
}

interface AccountProps {
  userData: UserData;
  orders: Order[];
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
      referralCode: string;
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
      order_id: string;
      date: string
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
    cart: {
      shopping_cart: string;
      your_cart_is_empty: string;
      apply: string;
      discount: string;
      subtotal: string;
      total: string;
      checkout: string;
    }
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

export default function AccountView({ dictionary, userData, orders, locale }: AccountProps) {
  const router = useRouter();
  const { logout, setUser, isAuthLoaded } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('profile');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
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
    router.push(`/${locale}/auth/login`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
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
    setIsEditing(false);
  };
  
  if (!isAuthLoaded) {
    return <div>Loading...</div>;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'purchases':
        return (
          <div className="flex flex-col h-full">
            <h4 className="text-neutral-800 mb-4">{accDict.orderHistory}</h4>
            <div className="flex-grow overflow-y-auto no-scrollbar">
              {orders && orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="p-4 border border-neutral-200 shadow-sm">
                      <div className="flex justify-between items-center">
                        <h5 className="text-sm text-neutral-800 font-medium line-clamp-1">
                          {order.experiences?.[0]?.name || 'Order Details'}
                        </h5>
                        <h5 className="text-sm text-neutral-800 font-medium">${order.amount}</h5>
                      </div>
                      <div className="text-sm text-neutral-600 font-semibold mt-2">
                        <p>{accDict.order_id} {order.orderId}</p>
                        <p>{accDict.date} {new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-700">{accDict.noOrdersYet}</p>
              )}
            </div>
          </div>
        );
      case 'password':
        return (
          <div>
            <h4 className="text-neutral-800 mb-4">{accDict.changePassword}</h4>
            <form className="space-y-6">
              <input type="password" placeholder={accDict.current_password_placeholder} className="w-full p-3 text-sm border border-neutral-300"/>
              <input type="password" placeholder={accDict.new_password_placeholder} className="w-full p-3 text-sm border border-neutral-300"/>
              <input type="password" placeholder={accDict.confirm_password_placeholder} className="w-full p-3 text-sm border border-neutral-300"/>
              <button type="submit" className="text-white py-3 px-6 text-sm font-medium bg-[#A09167]/90 hover:bg-[#A09167] cursor-pointer">{accDict.update_password_button}</button>
            </form>
          </div>
        );
      case 'profile':
      default:
        return (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-neutral-800">{accDict.profileInformation}</h4>
              {!isEditing && (<button onClick={() => setIsEditing(true)} className="text-[#A09167] text-sm hover:underline cursor-pointer">{accDict.edit_button}</button>)}
            </div>
            <form>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-800">{accDict.firstName}</label>
                  <input type="text" name="firstName" value={isEditing ? formData.firstName : userData.firstName || ''} onChange={handleInputChange} disabled={!isEditing} className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-800">{accDict.lastName}</label>
                  <input type="text" name="lastName" value={isEditing ? formData.lastName : userData.lastName || ''} onChange={handleInputChange} disabled={!isEditing} className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-800">{accDict.username}</label>
                  <input type="text" name="username" value={isEditing ? formData.username : userData.username} onChange={handleInputChange} disabled={!isEditing} className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-800">{accDict.email}</label>
                  <input type="email" name="email" value={isEditing ? formData.email : userData.email} onChange={handleInputChange} disabled={!isEditing} className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"/>
                </div>
                {userData.referral_code && (
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-neutral-800">{accDict.referralCode}</label>
                    <input type="text" value={userData.referral_code?.code} disabled className="mt-1 w-full p-3 text-sm border border-neutral-300 disabled:bg-neutral-100"/>
                  </div>
                )}
              </div>
              {isEditing && (
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={handleSaveProfile} className="text-white py-3 px-8 text-sm font-medium bg-neutral-950 hover:bg-neutral-800 cursor-pointer">{accDict.save_button}</button>
                  <button type="button" onClick={handleCancelEdit} className="bg-neutral-200 text-neutral-700 py-3 px-8 text-sm font-medium hover:bg-neutral-300 cursor-pointer">{accDict.cancel_button}</button>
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
      <Nav dictionary={dictionary} locale={locale} />
      <main className="flex justify-center py-8 h-160">
        <div className="w-1/2 bg-neutral-100 shadow-xl flex flex-col h-full">
          <div className="flex-shrink-0">
            <div className="border-b border-neutral-200">
              <nav className="flex" aria-label="Tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as ActiveTab)}
                    className={`flex-1 py-4 text-sm font-semibold focus:outline-none transition-colors duration-200 ease-in-out cursor-pointer ${
                      activeTab === tab.key
                        ? 'text-black bg-neutral-200'
                        : 'text-neutral-600 hover:text-neutral-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="flex-grow min-h-0 p-8">
            {renderTabContent()}
          </div>

          <div className="flex-shrink-0 py-6 border-t border-neutral-200 text-center">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="bg-neutral-950 hover:bg-neutral-800 text-white py-3 px-8 text-sm font-medium disabled:opacity-50 cursor-pointer"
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