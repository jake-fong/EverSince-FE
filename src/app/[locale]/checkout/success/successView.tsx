'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '../../../../context/cartContext';
import { useAuth } from '../../../../context/authContext';
import { CartItem } from '../../../core/types';
import { Locale } from '../../../../lib/locale';

interface SuccessViewProps {
  dictionary: {
    loading_text: string;
    confirming_order_title: string;
    loading_auth_text: string;
    login_required_text: string;
    loading_user_text: string;
    order_failed_title: string;
    try_again_button: string;
    contact_support_text: string;
    session_expired_error: string;
    payment_successful_title: string;
    thank_you_message: string;
    order_summary_title: string;
    total_paid_label: string;
    order_details_unavailable: string;
    discover_more_button: string;
    payment_confirmation_failed_error: string;
    unexpected_error: string;
  };
  locale: Locale;
}

export default function SuccessView({ dictionary, locale }: SuccessViewProps) {
  const { cartItems, clearCart } = useCart();
  const { user, isAuthLoaded, isLoggedIn } = useAuth();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState('loading');
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasProcessed, setHasProcessed] = useState(false);

  const totalAmount = useMemo(() => {
    return confirmedItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
  }, [confirmedItems]);

  useEffect(() => {
    const paymentIntentId = searchParams.get('payment_intent');

    const confirmStripeOrder = async () => {
      if (!isAuthLoaded || !isLoggedIn || !user || !paymentIntentId || hasProcessed) {
        return;
      }

      setHasProcessed(true);

      // Retrieve cart and promo from localStorage
      const itemsToConfirm = JSON.parse(localStorage.getItem('pendingOrderCart') || '[]');
      const appliedPromo = JSON.parse(localStorage.getItem('pendingOrderPromo') || 'null');

      // Clear the stored data after retrieving it
      localStorage.removeItem('pendingOrderCart');
      localStorage.removeItem('pendingOrderPromo');

      try {
        const response = await fetch('/api/confirm-stripe-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentIntentId,
            cartItems: itemsToConfirm,
            user,
            appliedPromo,
            locale
          }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || dictionary.payment_confirmation_failed_error);
        }

        setConfirmedItems(itemsToConfirm);
        
        clearCart();
        setStatus('success');
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : dictionary.unexpected_error;
        setError(errMsg);
        setStatus('error');
      }
    };

    if (paymentIntentId) {
      if (isAuthLoaded && isLoggedIn && user && !hasProcessed) {
        confirmStripeOrder();
      } else if (isAuthLoaded && (!isLoggedIn || !user)) {
        setStatus('error');
        setError(dictionary.session_expired_error);
      }
    } else {
      if (!hasProcessed) {
        setHasProcessed(true);
        setConfirmedItems(cartItems);
        clearCart();
        setStatus('success');
      }
    }

  }, [searchParams, cartItems, clearCart, user, isLoggedIn, isAuthLoaded, hasProcessed, locale, dictionary]);

  if (status === 'loading') {
    return (
      <div className="text-center p-10">
        <h3 className="font-normal text-neutral-800">{dictionary.confirming_order_title}</h3>
        {!isAuthLoaded && <p className="text-sm text-neutral-600 mt-2">{dictionary.loading_auth_text}</p>}
        {isAuthLoaded && !isLoggedIn && <p className="text-sm text-red-600 mt-2">{dictionary.login_required_text}</p>}
        {isAuthLoaded && isLoggedIn && !user && <p className="text-sm text-red-600 mt-2">{dictionary.loading_user_text}</p>}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="text-center p-10">
        <h3 className="font-normal text-red-600">{dictionary.order_failed_title}</h3>
        <p className="text-neutral-600 mt-2">{error}</p>
        <Link href={`/${locale}/checkout`} className="bg-[#A09167]/90 hover:bg-[#A09167] text-white text-sm py-3 px-6 my-4 inline-block">
          {dictionary.try_again_button}
        </Link>
        <p className="text-neutral-600 text-sm">{dictionary.contact_support_text}</p>
      </div>
    );
  }

  return (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-12 h-12 text-green-500 mb-6"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>

      <h3 className="font-normal text-neutral-800 mb-4">{dictionary.payment_successful_title}</h3>
      <p className="text-base text-neutral-600 mb-8">{dictionary.thank_you_message}</p>
      {confirmedItems.length > 0 ? (
        <div className="bg-neutral-100 p-4 sm:p-6 shadow-xl w-full max-w-2xl mb-8">
          <h4 className="text-lg font-medium text-neutral-800 mb-4">{dictionary.order_summary_title}</h4>
          
          {/* --- HEADER FOR THE LIST --- */}
          <div className="grid grid-cols-12 gap-4 text-xs font-bold text-neutral-500 uppercase pb-1 border-b border-neutral-300 mb-2">
            <div className="col-span-7">Experience</div>
            <div className="col-span-1">Qty</div>
            <div className="col-span-2 text-right">Price</div>
            <div className="col-span-2 text-right">Subtotal</div>
          </div>

          {/* --- CONFIRMED ITEMS LIST --- */}
          <ul className="space-y-4 mb-4">
            {confirmedItems.map((item: CartItem) => {
              const itemSubtotal = (item.price || 0) * (item.quantity || 1);
              return (
              <li key={item.priceId} className="grid grid-cols-12 gap-4 text-sm items-start">
                {/* Experience Column */}
                <div className="col-span-7">
                  <h6 className="font-medium leading-tight">{item.name}</h6>
                  <p className="text-xs text-neutral-600 mt-1">{item.description}</p>
                </div>
                {/* Quantity Column */}
                <div className="col-span-1 font-semibold">
                  {item.quantity}
                </div>
                {/* Price Column */}
                <div className="col-span-2 font-semibold text-right">
                  US${(item.price).toFixed(2)}
                </div>
                {/* Subtotal Column */}
                <div className="col-span-2 font-semibold text-right">
                  US${itemSubtotal.toFixed(2)}
                </div>
              </li>
              );
            })}
          </ul>
          
          {/* --- TOTALS SECTION --- */}
          <div className="flex justify-between items-center text-sm font-semibold pt-2 border-t border-neutral-300">
            <span>{dictionary.total_paid_label}</span>
            <span>US${totalAmount.toFixed(2)}</span>
          </div>
        </div>
      ) : (
        <p className="text-neutral-600">{dictionary.order_details_unavailable}</p>
      )}
      
      <Link href={`/${locale}`} className=" text-white py-3 px-8 text-sm font-semibold bg-[#A09167]/90 hover:bg-[#A09167] transition-colors duration-200">
        {dictionary.discover_more_button}
      </Link>
    </>
  );
}