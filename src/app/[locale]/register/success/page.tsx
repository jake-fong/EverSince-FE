// src/app/[locale]/checkout/success/page.tsx
'use client';

console.log('---- SUCCESS PAGE MODULE LOADED ----');

import { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '../../../../context/cartContext';
import { useAuth } from '../../../../context/authContext';
import { CartItem } from '../../../core/types'; // Import CartItem type

function OrderConfirmationPageContent() {
  const { cartItems, clearCart } = useCart();
  const { user, isAuthLoaded, jwt, isLoggedIn } = useAuth(); // Destructure jwt, user, isAuthLoaded, isLoggedIn
  const searchParams = useSearchParams();

  const [status, setStatus] = useState('loading');
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasProcessed, setHasProcessed] = useState(false);

  const totalAmount = useMemo(() => {
    return confirmedItems.reduce((sum, item) => sum + (item.price || 0), 0);
  }, [confirmedItems]);

  useEffect(() => {
    const paymentIntentId = searchParams.get('payment_intent');

    // --- CRITICAL DEBUG LOGS ---
    console.log('--- OrderConfirmationPageContent useEffect Debug ---');
    console.log('isAuthLoaded:', isAuthLoaded);
    console.log('isLoggedIn:', isLoggedIn);
    console.log('user:', user);
    console.log('jwt:', jwt);
    console.log('cartItems.length:', cartItems.length);
    console.log('paymentIntentId:', paymentIntentId);
    console.log('hasProcessed:', hasProcessed);
    console.log('----------------------------------------------------');
    // --- END DEBUG LOGS ---

    // Primary condition to proceed with Stripe confirmation:
    // 1. Auth context must be loaded.
    // 2. User must be logged in AND have a JWT.
    // 3. A paymentIntentId must be present in URL search params (indicating Stripe flow).
    // 4. The order must not have been processed yet.
    if (isAuthLoaded && isLoggedIn && user && jwt && paymentIntentId && !hasProcessed) {
        setHasProcessed(true); // Set to true immediately to prevent re-runs

        const itemsToConfirm = [...cartItems]; // Capture cartItems at this point

        const confirmStripeOrder = async () => { // Make it an inner function
            try {
                const response = await fetch('/api/confirm-stripe-order', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${jwt}`, // Ensure JWT is used here
                    },
                    body: JSON.stringify({
                        paymentIntentId,
                        cartItems: itemsToConfirm,
                        user,
                    }),
                });

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.message || 'Failed to confirm your order.');
                }

                setConfirmedItems(itemsToConfirm);
                clearCart();
                setStatus('success');
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
                setStatus('error');
                console.error("Stripe Order Confirmation Error:", err);
            }
        };
        
        confirmStripeOrder(); // Execute the confirmation function
    } else if (isAuthLoaded && (!isLoggedIn || !user || !jwt) && paymentIntentId) {
        // If auth is loaded, but user/jwt is missing for a Stripe paymentIntent,
        // it means the user session might have expired or there's an auth issue.
        setStatus('error');
        setError('Your session has expired or you are not logged in. Please log in again.');
        console.warn("Auth token or user missing for Stripe success page:", { isAuthLoaded, isLoggedIn, user, jwt });
    } else if (isAuthLoaded && !paymentIntentId && !hasProcessed) {
        // This branch handles non-Stripe payments (e.g., PayPal), where
        // no paymentIntentId is expected, and the order is already confirmed.
        // It should only run once.
        setHasProcessed(true);
        setConfirmedItems(cartItems);
        clearCart();
        setStatus('success');
    }
    // If not isAuthLoaded, or already processed, or no relevant flow, do nothing in this useEffect.
    // The initial 'loading' state handles the wait for isAuthLoaded.

  }, [searchParams, cartItems, clearCart, user, jwt, isLoggedIn, isAuthLoaded, hasProcessed]); // All relevant dependencies

  if (status === 'loading') {
    // Only show "Confirming..." if we're genuinely waiting for auth/data,
    // not if there's an immediate error from missing auth.
    if (!isAuthLoaded) {
      return <div className="text-center font-semibold text-lg p-10">Loading authentication data...</div>;
    }
    const paymentIntentId = searchParams.get('payment_intent');
    if (paymentIntentId && (!jwt || !user)) {
      return (
        <div className="text-center p-10">
          <h1 className="text-2xl font-bold text-red-600">Authentication Required</h1>
          <p className="text-gray-600 mt-2">Please ensure you are logged in. Redirecting to login...</p>
          {/* Optional: Add a timeout to redirect to login if JWT doesn't appear */}
          <Link href="/login" className="bg-blue-600 text-white py-2 px-4 rounded-lg mt-4 inline-block">
            Go to Login
          </Link>
        </div>
      );
    }
    // Default loading for confirmation
    return <div className="text-center font-semibold text-lg p-10">Confirming your order...</div>;
  }

  if (status === 'error') {
    return (
      <div className="text-center p-10">
        <h1 className="text-2xl font-bold text-red-600">Order Confirmation Failed</h1>
        <p className="text-gray-600 mt-2">{error}</p>
        <Link href="/checkout" className="bg-blue-600 text-white py-2 px-4 rounded-lg mt-4 inline-block">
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
      {confirmedItems.length > 0 && (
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
      )}
      <Link href="/" className="bg-blue-600 text-white py-3 px-8 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors duration-200">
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