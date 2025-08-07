'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Locale } from '../../lib/locale';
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
  const { isLoggedIn, logout, isAuthLoaded } = useAuth();
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const { cartItems, removeFromCart, appliedPromo, applyPromoCode, removePromoCode, updateCartItemWithPromo } = useCart();
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoMessage, setPromoMessage] = useState({ type: '', text: '' }); // Keep temporarily for error messages

  const toggleLeftSidebar = () => {
    setIsLeftSidebarOpen(!isLeftSidebarOpen);
    if (isRightSidebarOpen) setIsRightSidebarOpen(false);
  };

  const toggleRightSidebar = () => {
    setIsRightSidebarOpen(!isRightSidebarOpen);
    if (isLeftSidebarOpen) setIsLeftSidebarOpen(false);
  };

  const handleLogoutClick = () => {
    logout(); // Call the context's logout function
    router.push(`/${locale}`);
  };

  // --- NEW: Handler to validate and apply the promo code ---
  const handleApplyPromoCode = async () => {
    if (!promoCodeInput) return;
    setPromoMessage({ type: '', text: '' }); // Clear messages at start

    try {
      const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
      
      const response = await fetch(`${strapiUrl}/api/promo-codes/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCodeInput, cartItems }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Invalid promo code.');
      }

      // Attempt to apply the promo code via context
      // This is the key change: we check the return value of applyPromoCode
      const promoAppliedSuccessfully = applyPromoCode(data); //

      if (promoAppliedSuccessfully) { // If the context allowed the promo application
          if (data.type === 'Sweepstakes' && data.applicableItemIds.length > 0) {
              const affectedItemId = data.applicableItemIds[0];
              const originalCartItem = cartItems.find(item => item.id === affectedItemId);

              if (originalCartItem && originalCartItem.type === 'Sweepstakes') {
                  const originalEntriesMatch = originalCartItem.description.match(/(\d+)\s+entries/);
                  if (originalEntriesMatch && originalEntriesMatch[1]) {
                      const originalEntries = parseInt(originalEntriesMatch[1], 10);
                      const bonusPercentage = data.value;
                      const bonusEntries = Math.floor(originalEntries * (bonusPercentage / 100));
                      const newTotalEntries = originalEntries + bonusEntries;
                      
                      const newDescription = `${newTotalEntries} entries (+${bonusPercentage}% bonus)`;
                      
                      updateCartItemWithPromo(affectedItemId, newDescription);
                  } else {
                      console.warn("Could not parse original entries from description:", originalCartItem.description);
                  }
              }
          }
          setPromoCodeInput(''); // Clear input on successful application
          // You can optionally put a subtle success message here if desired
          // setPromoMessage({ type: 'success', text: `Promo code "${data.code}" applied!` });
      } else {
          // If promoAppliedSuccessfully is false, it means applyPromoCode in context prevented it
          // The warning message is already logged by the context, but we can update local state for user feedback
          if (appliedPromo && appliedPromo.code === data.code) { // Check if it's the same code being reapplied
             setPromoMessage({ type: 'error', text: 'This promo code is already active in your cart.' });
          } else { // It's a different code already applied
             setPromoMessage({ type: 'error', text: 'Another promo code is already applied. Please remove it first to apply a new one.' });
          }
      }

    } catch (error: unknown) {
      removePromoCode(); // Clear any existing promo on error
      // Safely access message, providing a fallback
      setPromoMessage({ type: 'error', text: (error instanceof Error ? error.message : 'An unexpected error occurred.') });
    }
  };

  // Calculate totals for display in the cart
  const subtotal = useMemo(() => cartItems.reduce((acc, item) => acc + (item.price || 0), 0), [cartItems]);
  const discountAmount = useMemo(() => {
    if (appliedPromo?.type === 'Fixed Price') {
      const applicableSubtotal = cartItems
        .filter(item => appliedPromo.applicableItemIds.includes(item.id))
        .reduce((acc, item) => acc + item.price, 0);
      return (applicableSubtotal * appliedPromo.value) / 100;
    }
    return 0;
  }, [cartItems, appliedPromo]);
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
      
      <nav className="sticky top-0 z-50 flex w-full justify-between items-center px-8 py-4 bg-neutral-800">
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
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="14 17 9 12 14 7" />
                <line x1="9" y1="12" x2="21" y2="12" />
              </svg>
              <span className="sr-only">{dictionary.navigation.logout || 'Logout'}</span>
            </button>
          ) : (
            // Login Icon when logged out
            <Link href={`${locale}/login`} className="text-white cursor-pointer" aria-label="Login">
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
            <button onClick={toggleLeftSidebar} aria-label="Close sidebar" className="text-white hover:text-[#A09167] cursor-pointer">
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
              <Link href={`/${locale}/experience?filter=all`} className="text-sm hover:text-[#A09167]" onClick={toggleLeftSidebar}>
                {dictionary.navigation.experiences}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/experience?filter=sweepstakes`} className="text-sm hover:text-[#A09167]" onClick={toggleLeftSidebar}>
                {dictionary.navigation.sweepstakes}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/experience?filter=fixed-price`} className="text-sm hover:text-[#A09167]" onClick={toggleLeftSidebar}>
                {dictionary.navigation.fixed_price}
              </Link>
            </li>
            {/* <li> */}
              {/* <Link href={`/${locale}/categories`} className="text-sm hover:text-[#DAA520]" onClick={toggleLeftSidebar}> */}
                {/* {dictionary.categories} */}
              {/* </Link> */}
            {/* </li> */}
            {/* <li> */}
              {/* <Link href={`/${locale}/locations`} className="text-sm hover:text-[#DAA520]" onClick={toggleLeftSidebar}> */}
                {/* {dictionary.locations} */}
              {/* </Link> */}
            {/* </li> */}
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

          <h2 className="text-base font-normal my-8">{dictionary.cart.shopping_cart}</h2>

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
                    <div className="flex flex-row w-full items-center">
                      <div className="flex flex-col w-4/5">
                        <span className='line-clamp-2'>{item.name}</span>
                        <span className="text-xs text-neutral-400">{item.description}</span>
                      </div>
                      <div className="flex w-1/5">
                        <span className="font-normal">${item.price.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Delete Button (x) */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="absolute top-0 right-0 text-neutral-400 hover:text-white rounded-full p-1 bg-neutral-600 flex items-center justify-center transform translate-x-1/2 -translate-y-1/2 cursor-pointer"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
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
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  className="flex-grow p-2 border bg-neutral-700 border-neutral-600 text-sm text-white placeholder-neutral-400"
                />
                <button onClick={handleApplyPromoCode} className="px-4 py-2 bg-[#A09167]/90 hover:bg-[#A09167] text-white text-sm cursor-pointer">
                  {dictionary.cart.apply}
                </button>
              </div>
              {promoMessage.text && (
                <p className={`mt-2 text-xs ${promoMessage.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                  {promoMessage.text}
                </p>
              )}

              <div className="space-y-1 mt-4 text-sm">
                <div className="flex justify-between text-neutral-300">
                  <span>{dictionary.cart.subtotal}</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {appliedPromo?.type === 'Fixed Price' && (
                  <div className="flex justify-between text-green-400">
                    <span>{dictionary.cart.discount} ({appliedPromo.value}%):</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm font-bold text-white pt-1 border-t border-neutral-700 mt-1">
                  <span>{dictionary.cart.total}</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Link 
                href={`/${locale}/checkout`}
                onClick={toggleRightSidebar}
                className="block w-full text-center mt-4 px-3 py-2 text-sm text-white bg-[#A09167]/90 hover:bg-[#A09167] cursor-pointer">
                {dictionary.cart.checkout}
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}