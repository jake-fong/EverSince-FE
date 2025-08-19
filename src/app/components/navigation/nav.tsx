'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Locale } from '../../../lib/locale';
import { useCart } from '../../../context/cartContext';
import { useAuth } from '../../../context/authContext';
import { LanguageSwitcher } from './languageSwitcher';


interface NavProps {
  dictionary: {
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
  };
  locale: Locale;
}

export default function Nav({ dictionary, locale }: NavProps) {
  const router = useRouter();
  const { user, isLoggedIn, logout, isAuthLoaded } = useAuth();
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const { 
    cartItems, 
    removeFromCart, 
    appliedPromo: appliedCode, 
    applyPromoCode: applyCode, 
    removePromoCode: removeAppliedCode, 
    updateCartItemWithPromo: updateCartItemWithBonus 
  } = useCart();
  const [codeInput, setCodeInput] = useState('');
  const [codeMessage, setCodeMessage] = useState({ type: '', text: '' });

  const toggleLeftSidebar = () => {
    setIsLeftSidebarOpen(!isLeftSidebarOpen);
    if (isRightSidebarOpen) setIsRightSidebarOpen(false);
  };

  const toggleRightSidebar = () => {
    setIsRightSidebarOpen(!isRightSidebarOpen);
    if (isLeftSidebarOpen) setIsLeftSidebarOpen(false);
  };

  const handleFilterClick = (filter: string) => {
  router.push(`/${locale}/experience?filter=${filter}`);
  setIsLeftSidebarOpen(false);
};

  const handleLogoutClick = () => {
    logout(); // Call the context's logout function
    router.push(`/${locale}`);
  };

  // Handler to validate and apply the promo code
  const handleApplyCode = async () => {
    if (!codeInput) return;
    setCodeMessage({ type: '', text: '' });

    try {
      const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
      
      const promoResponse = await fetch(`${strapiUrl}/api/promo-codes/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeInput, cartItems }),
      });

      if (promoResponse.ok) {
        const data = await promoResponse.json();
        const codeAppliedSuccessfully = applyCode(data);

        if (codeAppliedSuccessfully) {
            if (data.type === 'Sweepstakes' && data.applicableItemIds.length > 0) {
                const affectedItemId = data.applicableItemIds[0];
                const originalCartItem = cartItems.find(item => item.id === affectedItemId);
                if (originalCartItem?.type === 'Sweepstakes' && originalCartItem.entries !== undefined) {
                    const bonusPercentage = data.value;
                    const bonusEntries = Math.floor(originalCartItem.entries * (bonusPercentage / 100));
                    const newTotalEntries = originalCartItem.entries + bonusEntries;
                    const newDescription = `${newTotalEntries} entries (+${bonusPercentage}% bonus)`;
                    updateCartItemWithBonus(affectedItemId, newDescription, newTotalEntries);
                }
            }
            setCodeInput('');
        } else {
            setCodeMessage({ type: 'error', text: 'A code is already applied. Please remove it first.' });
        }
        return;
      } 
      
      if (promoResponse.status === 404) {
        const referralResponse = await fetch(`${strapiUrl}/api/referral-codes/validate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            code: codeInput,
            userId: user?.id
          }),
        });

        if (referralResponse.ok) {
          const data = await referralResponse.json();
          const codeAppliedSuccessfully = applyCode(data);

          if (codeAppliedSuccessfully) {
            cartItems.forEach(item => {
              if (item.type === 'Sweepstakes' && item.entries !== undefined) {
                const bonusPercentage = data.value;
                const bonusEntries = Math.floor(item.entries * (bonusPercentage / 100));
                const newTotalEntries = item.entries + bonusEntries;
                const newDescription = `${newTotalEntries} entries (+${bonusPercentage}% bonus)`;
                updateCartItemWithBonus(item.id, newDescription, newTotalEntries);
              }
            });
            setCodeInput('');
          } else {
            setCodeMessage({ type: 'error', text: 'A code is already applied. Please remove it first.' });
          }
          return;
        } else {
          const referralErrorData = await referralResponse.json();
          throw new Error(referralErrorData.error?.message || 'Invalid referral code.');
        }
      } 
      
      const promoErrorData = await promoResponse.json();
      throw new Error(promoErrorData.error?.message || 'Invalid code.');

    } catch (error: unknown) {
      removeAppliedCode();
      setCodeMessage({ type: 'error', text: (error instanceof Error ? error.message : 'An unexpected error occurred.') });
    }
  };

  // Calculate totals for display in the cart
  const subtotal = useMemo(() => cartItems.reduce((acc, item) => acc + (item.price || 0), 0), [cartItems]);

  const discountAmount = useMemo(() => {
    if (appliedCode?.type === 'Fixed Price') {
      const applicableSubtotal = cartItems
        .filter(item => appliedCode.applicableItemIds.includes(item.id))
        .reduce((acc, item) => acc + item.price, 0);
      return (applicableSubtotal * appliedCode.value) / 100;
    }
    return 0;
  }, [cartItems, appliedCode]);

  const total = subtotal - discountAmount;

  // Ensure content is only shown after auth state is loaded to prevent hydration errors
  if (!isAuthLoaded) {
    return null; // Or a loading spinner for the nav if preferred
  }

  return (
    <>
      {/* Overlay that appears when a sidebar is open, allowing users to click outside to close */}
      {(isLeftSidebarOpen || isRightSidebarOpen) && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => {
            if (isLeftSidebarOpen) setIsLeftSidebarOpen(false);
            if (isRightSidebarOpen) setIsRightSidebarOpen(false);
          }}
          aria-label="Close sidebar overlay"
        />
      )}
      
      <nav className="sticky top-0 z-50 flex w-full justify-between items-center px-4 sm:px-8 py-4 bg-neutral-800">
        <div className="flex justify-center items-center space-x-4">
          {/* Hamburger Icon Button */}
          <button onClick={toggleLeftSidebar} aria-label="Open sidebar">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6 text-white cursor-pointer"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>

          <Link href={`/${locale}`}>
            <Image
              src="/logo/logo.png"
              alt='Logo'
              height={25}
              width={25}
            />
          </Link>
        </div>

        
        <div className="flex flex-row items-center space-x-2">
          {/* Gear Icon */}
          {isLoggedIn && ( // Only show when logged in
            <Link href={`/${locale}/account`} className="text-white hover:text-[#A09167]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path  
                  d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.438.995s.145.755.438.995l1.003.827c.424.35.534.954.26 1.431l-1.296 2.247a1.125 1.125 0 01-1.37.49l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.127c-.332.183-.582.495-.645.87l-.213 1.281c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.645-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.37-.49l-1.296-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.437-.995s-.145-.755-.437-.995l-1.004-.827a1.125 1.125 0 01-.26-1.431l1.296-2.247a1.125 1.125 0 011.37-.49l1.217.456c.355.133.75.072 1.076-.124.072-.044.146-.087.22-.127.332-.183.582.495.645-.87l.213-1.281z"
                />
                <path
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="sr-only">{dictionary.navigation.account}</span>
            </Link>
          )}
          
          {/* Shopping Cart Icon with Badge */}
          <button onClick={toggleRightSidebar} aria-label="Open shopping cart" className="relative text-white hover:text-[#A09167] cursor-pointer"> {/* Added relative positioning */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7a1 1 0 00.9 1.3H19m-2 4a1 1 0 100-2 1 1 0 000 2zm-10 0a1 1 0 100-2 1 1 0 000 2z" />
            </svg>
            {cartItems.length > 0 && ( // Conditionally render badge
              <span className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 bg-red-500 text-white text-[11px] rounded-full w-4 h-4 flex items-center justify-center leading-none z-10">
                {cartItems.length} {/* Display item count */}
              </span>
            )}
          </button>

          {/* Account/Logout/Login Icon */}
          {isLoggedIn ? (
            // Logout Icon when logged in
            <button onClick={handleLogoutClick} className="text-white hover:text-[#A09167] cursor-pointer" aria-label="Logout">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              <span className="sr-only">{dictionary.navigation.login}</span>
            </button>
          ) : (
            // Login Icon when logged out
            <Link href={`${locale}/auth/login`} className="text-white cursor-pointer" aria-label="Login">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="14 17 9 12 14 7" />
                <line x1="9" y1="12" x2="21" y2="12" />
              </svg>
              <span className="sr-only">{dictionary.navigation.logout || 'Logout'}</span>
            </Link>
          )}
        </div>
      </nav>

      {/* Left Sidebar Content */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-neutral-800 text-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isLeftSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full p-4">
          <div className="flex justify-between items-center mb-4">
            <LanguageSwitcher locale={locale} />
            <button onClick={toggleLeftSidebar} aria-label="Close sidebar" className="text-white hover:text-[#A09167] cursor-pointer" >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <ul className="text-center my-4 space-y-4">
            <li>
              <button onClick={() => handleFilterClick('all')} className="text-sm hover:text-[#A09167] w-full text-center cursor-pointer">
                {dictionary.navigation.experiences}
              </button>
            </li>
            <li>
              <button onClick={() => handleFilterClick('sweepstakes')} className="text-sm hover:text-[#A09167] w-full text-center cursor-pointer">
                {dictionary.navigation.sweepstakes}
              </button>
            </li>
            <li>
              <button onClick={() => handleFilterClick('fixed-price')} className="text-sm hover:text-[#A09167] w-full text-center cursor-pointer">
                {dictionary.navigation.fixed_price}
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Right Sidebar Content */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-neutral-800 text-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isRightSidebarOpen ? 'translate-x-0' : 'translate-x-full' // Slide in/out from right
        }`}
      >
        <div className="flex flex-col p-8 h-full">
          {/* Close Button for Right Sidebar */}
          <button onClick={toggleRightSidebar} aria-label="Close shopping cart" className="absolute top-4 left-4 text-white hover:text-[#A09167] cursor-pointer">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <h4 className="text-base font-normal my-8">{dictionary.cart.shopping_cart}</h4>

          <div className="text-white text-sm mb-8">
            {cartItems.length === 0 ? (
              <p className="text-white text-sm">{dictionary.cart.your_cart_is_empty}</p>
            ) : (
              <ul className="space-y-6">
                {cartItems.map((item) => (
                  <li
                    key={item.id}
                    className="relative flex justify-between items-start text-white text-sm bg-neutral-600 p-3"
                  >
                    <div className="flex flex-row w-full items-start">
                      <div className="flex flex-col w-4/5">
                        <h5 className='text-[13px] font-medium line-clamp-2 leading-4 mb-1'>{item.name}</h5>
                        <span className="text-xs text-neutral-300">
                          {item.description}
                        </span>
                      </div>
                      <div className="flex flex-row w-1/5 justify-end">
                        <h5 className="text-[13px] font-medium">${item.price.toFixed(2)}</h5>
                      </div>
                    </div>

                    {/* Delete Button (x) */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="absolute top-0 right-0 text-neutral-300 hover:text-white rounded-full p-1 bg-rose-700 flex items-center justify-center transform translate-x-1/2 -translate-y-1/2 cursor-pointer"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Checkout Button */}
          {cartItems.length > 0 && (
            <div className="mt-auto pt-4 border-t border-neutral-700">
              <div className="flex space-x-2">
                <input 
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  className="flex-grow p-2 border bg-neutral-700 border-neutral-600 text-sm text-white placeholder-neutral-400 focus:outline-none"
                />
                <button onClick={handleApplyCode} className="px-4 py-2 bg-[#A09167]/90 hover:bg-[#A09167] text-white text-sm cursor-pointer">
                  {dictionary.cart.apply}
                </button>
              </div>
              {codeMessage.text && (
                <p className={`mt-2 text-xs ${codeMessage.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                  {codeMessage.text}
                </p>
              )}

              <div className="space-y-1 mt-4 text-sm">
                <div className="flex justify-between text-neutral-300">
                  <span>{dictionary.cart.subtotal}</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {appliedCode?.type === 'Fixed Price' && (
                  <div className="flex justify-between text-green-400">
                    <span>{dictionary.cart.discount} ({appliedCode.value}%):</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm font-semiboold text-white pt-1 border-t border-neutral-700 mt-1">
                  <span>{dictionary.cart.total}</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Link 
                href={`/${locale}/checkout`}
                onClick={toggleRightSidebar}
                className="block w-full text-center mt-4 py-3 text-sm text-white bg-[#A09167]/90 hover:bg-[#A09167] cursor-pointer">
                {dictionary.cart.checkout}
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}