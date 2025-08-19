'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/cartContext';
import { useAuth } from '@/context/authContext';
import { Locale } from '@/lib/locale';
import { type Dictionary } from '@/lib/dictionaries';
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import StripeElement from "@/app//components/stripe/stripeElement";
import { PayPalScriptProvider, PayPalButtons, PayPalButtonsComponentProps } from '@paypal/react-paypal-js';

if (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY === undefined) {
  throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not defined");
}
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export default function CheckoutView({ dictionary, locale }: { dictionary: Dictionary, locale: Locale }) {
	const router = useRouter();
	
	const { cartItems, appliedPromo } = useCart();
	const { user, isLoggedIn, isAuthLoaded, jwt } = useAuth();
	const [ paymentStatus, setPaymentStatus ] = useState<'idle' | 'success' | 'error' | 'loading'>('idle');
	const [ paymentMessage, setPaymentMessage ] = useState('');
	const [ isProcessing, setIsProcessing ] = useState(false);
  const [ paypalError, setPaypalError ] = useState("");
  const [ stripeElementsKey, setStripeElementsKey ] = useState(0);
  const [ shouldRedirect, setShouldRedirect ] = useState(false);

  // --- Price Calculations using useMemo ---
  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0);
  }, [cartItems]);

  const discountAmount = useMemo(() => {
    if (appliedPromo?.type === 'Fixed Price' && subtotal > 0) {
      return subtotal * (appliedPromo.value / 100);
    }
    return 0;
  }, [appliedPromo, subtotal]);

  const total = useMemo(() => {
    const finalTotal = subtotal - discountAmount;
    return finalTotal > 0 ? finalTotal : 0;
  }, [subtotal, discountAmount]);

  useEffect(() => {
    if (isAuthLoaded && !isLoggedIn) {
      const timer = setTimeout(() => {
          setShouldRedirect(true);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isAuthLoaded, isLoggedIn]);

  useEffect(() => {
    if (shouldRedirect) {
      router.replace(`/${locale}/auth/login`);
    }
  }, [shouldRedirect, router, locale]);

  useEffect(() => {
    if (paymentStatus === 'success') {
      setStripeElementsKey(prevKey => prevKey + 1);
    }
  }, [paymentStatus]);

  useEffect(() => {
    if (cartItems.length === 0 && paymentStatus === 'idle') {
      router.push(`/${locale}`);
    }
  }, [cartItems.length, paymentStatus, router, locale]);

  type CreateOrder = PayPalButtonsComponentProps['createOrder'];
  type OnApprove = PayPalButtonsComponentProps['onApprove'];
  type OnError = PayPalButtonsComponentProps['onError'];

  const createOrder: CreateOrder = (data, actions) => {
    return actions.order.create({
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: { value: total.toFixed(2), currency_code: 'USD' },
          description: `Your Order Description`,
        },
      ],
    });
  };

	const onApprove: OnApprove = async (data) => {
    
    setIsProcessing(true);
    
    if (!isLoggedIn || !user) {
      setPaypalError(dictionary?.checkout_page?.auth_required_message_paypal || 'Authentication required. Please log in to proceed.');
      setPaymentStatus('error');
      setIsProcessing(false);
      return;
    }

    try {
      const response = await fetch('/api/confirm-paypal-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderID: data.orderID,
          cartItems: cartItems,
          appliedPromo: appliedPromo,
          locale: locale
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || (dictionary?.checkout_page?.payment_confirmation_failed || 'Payment confirmation failed.'));
      }

      setPaymentStatus('success');
      setPaymentMessage(dictionary?.checkout_page?.payment_success_message || 'Your payment was processed successfully!');

      router.push(`/${locale}/checkout/success`);

    } catch (error: unknown) {
      console.error('CheckoutPage: Payment failed:', error);
      setPaypalError((error instanceof Error ? error.message : (dictionary?.checkout_page?.payment_failed_message || 'An unexpected error occurred.')) || (dictionary?.checkout_page?.payment_failed_message || 'Payment failed. Please try again.'));
      setPaymentStatus('error');
      setPaymentMessage(dictionary?.checkout_page?.payment_error_message || 'There was an issue with your payment. Please try again.');

    } finally {
      setIsProcessing(false);
    }
  };

  const onError: OnError = (err) => {
    console.error('CheckoutPage: PayPal error:', err);
    setPaypalError(dictionary?.checkout_page?.paypal_error_message || 'An error occurred with PayPal. Please try again.');
    setPaymentStatus('error');
    setPaymentMessage(dictionary?.checkout_page?.paypal_error_message || 'An error occurred with PayPal. Please try again.');
  };

  if (!isAuthLoaded) {
    return <div className="container mx-auto px-4 py-8 text-center">{dictionary?.loading || 'Loading...'}</div>;
  }

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
          <div className="container mx-auto px-4 py-8 text-center bg-neutral-50 p-6 sm:p-8 shadow-lg max-w-lg">
              <p className="text-lg sm:text-xl font-semibold text-neutral-800 mb-4">{dictionary.checkout_page.auth_required_title}</p>
              <p className="text-sm sm:text-base text-neutral-700">{dictionary.checkout_page.auth_required_message_redirecting}</p>
              <button
                onClick={() => router.push(`/${locale}/auth/login`)}
                className="mt-6 text-white text-sm px-6 py-2 bg-[#A09167]/90 hover:bg-[#A09167] cursor-pointer"
            >
                {dictionary.checkout_page.go_to_login_button}
              </button>
          </div>
      </div>
    );
  }

	return (
		<div className="container mx-auto px-4 py-8 min-h-screen">
      <Link href={`/${locale}`} className="flex flex-row justify-start items-center text-sm text-[#A09167] font-medium mb-4 cursor-pointer">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24" 
          strokeWidth={2} 
          stroke="currentColor" 
          className="w-4 h-4 mr-2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        <div>{dictionary.checkout_page.return}</div>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
				
        {/* Left Column */}
        <div className="bg-neutral-100 p-4 sm:p-6 shadow-xl">

					<h3 className="text-lg font-medium text-neutral-800">{dictionary.checkout_page.payment_information_heading}</h3>

          {paymentStatus === 'success' && (
						<div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 my-4" role="alert">
							<p className="font-bold">{dictionary.checkout_page.success_alert_title}</p>
							<p>{paymentMessage}</p>
              <button onClick={() => router.push(`/${locale}/checkout/success`)} className="mt-4 bg-green-600 text-white py-2 px-4 hover:bg-green-700">
                {dictionary.checkout_page.view_order_button}
              </button>
						</div>
					)}

					{paymentStatus === 'error' && (
						<div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 my-4" role="alert">
							<p className="font-bold">{dictionary.checkout_page.error_alert_title}</p>
							<p>{paymentMessage}</p>
						</div>
					)}
					
          {paymentStatus !== 'success' && (
            <div>
              {/* Stripe Section */}
              <div>
                {user ? (
                  <Elements 
                    key={stripeElementsKey} 
                    stripe={stripePromise} 
                    options={{
                      mode: "payment",
                      amount: Math.round(total * 100),
                      currency: "usd",
                    }}>
                      <StripeElement 
                        totalAmount={total} 
                        user={user} 
                        jwt={jwt} 
                        cartItems={cartItems} 
                        appliedPromo={appliedPromo}
                        locale={locale}  
                      />
                  </Elements>
                ) : (
                  <p className="text-neutral-500">{dictionary.checkout_page.loading_payment_options_message}</p>
                )}
              </div>
              
              <div className="relative my-6 flex items-center justify-center">
                <div className="absolute inset-x-0 h-px bg-neutral-300" />
                <div className="relative z-10 bg-neutral-100 px-4 text-sm font-medium text-neutral-500">
                  {dictionary.checkout_page.or}
                </div>
              </div>
              
              {/* PayPal Section */}
              <div>
                <PayPalScriptProvider options={{
                  clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '',
                  currency: 'USD',
                  intent: 'capture', 'data-sdk-integration-source': 'integrationbuilder_sc', 'data-merchant-id': 'your-merchant-id'
                }}>
                  <PayPalButtons
                    createOrder={createOrder}
                    onApprove={onApprove}
                    onError={onError}
                    style={{ layout: "vertical" }}
                    disabled={isProcessing}
                  />
                </PayPalScriptProvider>
                {paypalError && <p className="text-red-500 text-sm mt-2">{paypalError}</p>}
              </div>

            </div>
          )}
				</div>

				{/* Right Column: Order Summary */}
        <div className="bg-neutral-100 p-4 sm:p-6 shadow-xl flex flex-col min-h-full">
          <h3 className="text-lg font-medium text-neutral-800 mb-4">{dictionary.checkout_page.order_summary_heading}</h3>
          
          <div className="flex-grow flex flex-col justify-between">
            {cartItems.length > 0 ? (
              <>
                {/* --- HEADER FOR THE LIST --- */}
                <div className="grid grid-cols-12 gap-4 text-xs font-bold text-neutral-500 uppercase pb-1 border-b border-neutral-300 mb-2">
                  <div className="col-span-7">Experience</div>
                  <div className="col-span-1">Qty</div>
                  <div className="col-span-2 text-right">Price</div>
                  <div className="col-span-2 text-right">Subtotal</div>
                </div>

                {/* --- CART ITEMS LIST --- */}
                <ul className="space-y-4 mb-4 flex-grow">
                  {cartItems.map((item) => {
                    const itemSubtotal = item.price * (item.quantity || 1);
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
                <div className="flex-shrink-0 pt-2 border-t border-neutral-300 space-y-2">
                  {appliedPromo && discountAmount > 0 && (
                    <div className="flex justify-between items-center text-sm mb-2">
                      <span>{dictionary.cart.discount} ({appliedPromo.value}%):</span>
                      <span>-US${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span>{dictionary.checkout_page.total_label}:</span>
                    <span>US${total.toFixed(2)}</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-neutral-600">{dictionary.checkout_page.empty_cart_message}</p>
            )}
          </div>
        </div>
			</div>
		</div>
	);
}