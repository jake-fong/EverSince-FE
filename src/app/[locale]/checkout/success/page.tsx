// src/app/[locale]/checkout/success/page.tsx
'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation'; // Import useParams
import { useCart } from '../../../../context/cartContext';
import { useAuth } from '../../../../context/authContext';
import { CartItem } from '../../../core/types';

function OrderConfirmationPageContent() {
  const { cartItems, clearCart } = useCart();
  const { user, isAuthLoaded, jwt, isLoggedIn } = useAuth();
  const searchParams = useSearchParams();
  const params = useParams(); // Get params for locale

  const [status, setStatus] = useState('loading');
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasProcessed, setHasProcessed] = useState(false);

  const totalAmount = useMemo(() => {
    return confirmedItems.reduce((sum, item) => sum + (item.price || 0), 0);
  }, [confirmedItems]);

  useEffect(() => {
    const paymentIntentId = searchParams.get('payment_intent');

    console.log('--- OrderConfirmationPageContent useEffect Debug (Final Solution) ---');
    console.log('Timestamp:', new Date().toISOString());
    console.log('isAuthLoaded:', isAuthLoaded);
    console.log('isLoggedIn:', isLoggedIn);
    console.log('user:', user);
    console.log('jwt:', jwt); // This will be null if only HttpOnly cookie is used
    console.log('cartItems.length:', cartItems.length);
    console.log('paymentIntentId:', paymentIntentId);
    console.log('hasProcessed:', hasProcessed);
    console.log('----------------------------------------------------');

    const confirmStripeOrder = async () => {
      // Re-check conditions right before the fetch to be absolutely sure
      if (!isAuthLoaded || !isLoggedIn || !user || !paymentIntentId || hasProcessed) {
        console.warn("SuccessPage: Attempted confirmStripeOrder without full auth/data or already processed. Exiting.");
        return;
      }

      setHasProcessed(true); // Mark as processing to prevent re-entry

      const itemsToConfirm = [...cartItems];

      try {
        const response = await fetch('/api/confirm-stripe-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // JWT is sent via HttpOnly cookie automatically by the browser, no manual header needed here.
          },
          body: JSON.stringify({
            paymentIntentId,
            cartItems: itemsToConfirm,
            user,
          }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || 'Payment confirmation failed.');
        }

        setConfirmedItems(itemsToConfirm);
        clearCart();
        setStatus('success');
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'An unexpected error occurred.';
        setError(errMsg);
        setStatus('error');
        console.error("SuccessPage: Stripe Order Confirmation Error:", err);
      }
    };
    
    // --- Determine if we should call confirmStripeOrder ---
    if (paymentIntentId) { // This indicates a Stripe payment flow
      if (isAuthLoaded && isLoggedIn && user && !hasProcessed) {
        confirmStripeOrder();
      } else if (isAuthLoaded && (!isLoggedIn || !user)) {
        // Auth loaded, but user/session is gone. Show error immediately.
        setStatus('error');
        setError('Your session has expired or you are not logged in. Please log in again.');
        console.warn("SuccessPage: Auth state missing for Stripe success page after load.");
        // Optional: Redirect to login after a short delay if this is a persistent issue
        // const currentLocale = params.locale;
        // setTimeout(() => router.push(`/${currentLocale}/login`), 3000);
      }
    } else { // This handles non-Stripe payments (e.g., PayPal redirect)
      if (!hasProcessed) {
        setHasProcessed(true);
        setConfirmedItems(cartItems);
        clearCart();
        setStatus('success');
      }
    }

  }, [searchParams, cartItems, clearCart, user, isLoggedIn, isAuthLoaded, hasProcessed, params.locale]); // Add params.locale to dependencies

  // --- Render based on status ---
  if (status === 'loading') {
    return (
      <div className="text-center p-10">
        <h1 className="text-xl font-bold text-gray-700">Confirming your order...</h1>
        {!isAuthLoaded && <p className="text-gray-500 mt-2">Loading authentication data...</p>}
        {isAuthLoaded && !isLoggedIn && <p className="text-red-500 mt-2">Please ensure you are logged in.</p>}
        {isAuthLoaded && isLoggedIn && !user && <p className="text-red-500 mt-2">Loading user data...</p>}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="text-center p-10">
        <h1 className="text-2xl font-bold text-red-600">Order Confirmation Failed</h1>
        <p className="text-gray-600 mt-2">{error}</p>
        <Link href={`/${params.locale}/checkout`} className="bg-blue-600 text-white py-2 px-4 rounded-lg mt-4 inline-block">
          Please try again
        </Link>
        <p className="text-gray-600 mt-2 text-sm">If the problem persists, please contact support.</p>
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
        className="w-24 h-24 text-green-500 mb-6"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Payment Successful!</h1>
      <p className="text-lg text-gray-700 mb-8">Thank you for your order. Your purchase has been confirmed.</p>
      {confirmedItems.length > 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800 border-b pb-2">Order Summary</h2>
          <ul className="space-y-3 mb-4">
            {confirmedItems.map((item: CartItem) => (
              <li key={item.id} className="flex justify-between items-center text-gray-700 text-base">
                <div>
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-gray-500">{item.description}</div>
                </div>
                <div className="font-semibold">${item.price.toFixed(2)}</div>
              </li>
            ))}
          </ul>
          <div className="flex justify-between items-center text-xl font-bold pt-4 border-t">
            <span>Total Paid:</span>
            <span>${totalAmount.toFixed(2)}</span>
          </div>
        </div>
      ) : (
        <p className="text-gray-600">Order details are not available. Cart might have been cleared.</p>
      )}
      <Link href={`/${params.locale}`} className="bg-blue-600 text-white py-3 px-8 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors duration-200">
        Discover More Experiences
      </Link>
    </>
  );
}

export default function OrderConfirmationPageWrapper() {
  return (
    <Suspense fallback={<div className="text-center p-8">Loading Confirmation...</div>}>
      <div className="container mx-auto px-4 py-16 min-h-screen flex flex-col items-center justify-center">
        <OrderConfirmationPageContent />
      </div>
    </Suspense>
  );
}