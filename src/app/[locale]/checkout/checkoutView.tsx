// src/app/[locale]/checkout/checkoutView.tsx
'use client'; // This is a Client Component

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useCart } from '../../../context/cartContext';
import { useAuth } from '../../../context/authContext';
import { Locale } from '../../lib/locale';
// Removed getDictionary import as it will be passed as a prop
// import { getDictionary } from '@/app/lib/dictionaries';

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import StripeElement from "../../components/stripe/stripeElement";

import { PayPalScriptProvider, PayPalButtons, PayPalButtonsComponentProps } from '@paypal/react-paypal-js';

// No MagicLinkAuthForm import here either
// import MagicLinkAuthForm from '@/app/components/auth/MagicLinkAuthForm';

if (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY === undefined) {
  throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not defined");
}
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

// MODIFIED: checkoutView now receives 'dictionary' and 'currentLocale' as props
export default function CheckoutView({ dictionary, currentLocale }: { dictionary: any, currentLocale: Locale }) {
	const router = useRouter();
	// const params = useParams(); // No longer need useParams, currentLocale is passed

    // currentLocale is now received as a prop
    // const currentLocale = params.locale as string as Locale; 

	const [total, setTotal] = useState(0);
	const { cartItems, clearCart } = useCart();
	const { user, isLoggedIn, isAuthLoaded, jwt } = useAuth();
	
	const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'error' | 'loading'>('idle');
	const [paymentMessage, setPaymentMessage] = useState('');

	const [isProcessing, setIsProcessing] = useState(false);
    const [paypalError, setPaypalError] = useState("");

    const [stripeElementsKey, setStripeElementsKey] = useState(0);

    // No magicAuthMessage states as MagicLinkAuthForm is not used here
    // const [magicAuthMessage, setMagicAuthMessage] = useState<string | null>(null);
    // const [magicAuthMessageType, setMagicAuthMessageType] = useState<'success' | 'error' | ''>('');


    const [shouldRedirect, setShouldRedirect] = useState(false);

    useEffect(() => {
        if (isAuthLoaded && !isLoggedIn) {
            console.log("CheckoutView: User not logged in. Setting up delayed redirect.");
            const timer = setTimeout(() => {
                setShouldRedirect(true);
            }, 3000); // 3000 milliseconds = 3 seconds delay

            return () => clearTimeout(timer);
        }
    }, [isAuthLoaded, isLoggedIn]);

    useEffect(() => {
        if (shouldRedirect) {
            console.log("CheckoutView: Initiating redirect to login page.");
            router.replace(`/${currentLocale}/login`);
        }
    }, [shouldRedirect, router, currentLocale]);


    useEffect(() => {
      if (paymentStatus === 'success') {
        setStripeElementsKey(prevKey => prevKey + 1);
      }
    }, [paymentStatus]);

    useEffect(() => {
      const calculatedTotal = cartItems.reduce((acc, item) => acc + (item.price || 0), 0);
      setTotal(calculatedTotal);
    }, [cartItems]);

    useEffect(() => {
      if (cartItems.length === 0 && paymentStatus === 'idle') {
        router.push(`/${currentLocale}`);
      }
    }, [cartItems.length, paymentStatus, router, currentLocale]);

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

	const onApprove: OnApprove = async (data, actions) => {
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
            user: user,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || (dictionary?.checkout_page?.payment_confirmation_failed || 'Payment confirmation failed.'));
        }

        setPaymentStatus('success');
        setPaymentMessage(dictionary?.checkout_page?.payment_success_message || 'Your payment was processed successfully!');
        clearCart();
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

    // Removed MagicLinkAuthForm related handlers
    // const handleMagicAuthAttempt = () => { /* ... */ };
    // const handleMagicAuthLinkSentSuccess = (didToken, message) => { /* ... */ };
    // const handleMagicAuthError = (errorMessage) => { /* ... */ };


    // Now, dictionary is passed as a prop, so no local loading state for it.
    // We only check isAuthLoaded.
    if (!isAuthLoaded) {
      return <div className="container mx-auto px-4 py-8 text-center">{dictionary?.loading || 'Loading...'}</div>;
    }

    if (!isLoggedIn) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="container mx-auto px-4 py-8 text-center bg-gray-50 p-8 rounded-lg shadow-lg">
                    <p className="text-xl font-semibold text-gray-800 mb-4">{dictionary.checkout_page.auth_required_title}</p>
                    <p className="text-gray-700">{dictionary.checkout_page.auth_required_message_redirecting}</p>
                    <button
                        onClick={() => router.push(`/${currentLocale}/login`)}
                        className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 text-sm"
                    >
                        {dictionary.checkout_page.go_to_login_button}
                    </button>
                </div>
            </div>
        );
    }

	return (
		<div className="container mx-auto px-4 py-8 min-h-screen">
			<h1 className="text-4xl font-bold mb-8 text-gray-900">{dictionary.checkout_page.title}</h1>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
				<div className="bg-white p-6 rounded-lg shadow-md">
					<h2 className="text-2xl font-semibold mb-6 text-gray-800">{dictionary.checkout_page.payment_information_heading}</h2>
					{paymentStatus === 'success' && (
						<div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4" role="alert">
							<p className="font-bold">{dictionary.checkout_page.success_alert_title}</p>
							<p>{paymentMessage}</p>
              <button onClick={() => router.push(`/${currentLocale}/checkout/success`)} className="mt-4 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700">
                {dictionary.checkout_page.view_order_button}
              </button>
						</div>
					)}
					{paymentStatus === 'error' && (
						<div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
							<p className="font-bold">{dictionary.checkout_page.error_alert_title}</p>
							<p>{paymentMessage}</p>
						</div>
					)}

          {paymentStatus !== 'success' && (
            <div className="space-y-8">
                <div className="border border-gray-200 p-4 rounded-lg bg-gray-50">
                    <h3 className="text-lg font-medium mb-3">{dictionary.checkout_page.pay_with_card_heading}</h3>
                    {user ? (
                        <Elements key={stripeElementsKey} stripe={stripePromise} options={{
                          mode: "payment",
                          amount: Math.round(total * 100),
                          currency: "usd",
                        }}>
                          <StripeElement totalAmount={total} user={user} jwt={jwt} />
                        </Elements>
                    ) : (
                        <p className="text-gray-500">{dictionary.checkout_page.loading_payment_options_message}</p>
                    )}
                </div>
                <div className="border border-gray-200 p-4 rounded-lg bg-gray-50">
                    <h3 className="text-lg font-medium mb-3">{dictionary.checkout_page.pay_with_paypal_heading}</h3>
                    <PayPalScriptProvider options={{
                      clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '',
                      currency: 'USD',
                      intent: 'capture'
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
				<div className="bg-white p-6 rounded-lg shadow-md">
					<h2 className="text-2xl font-semibold mb-4 text-gray-800">{dictionary.checkout_page.order_summary_heading}</h2>
					{cartItems.length > 0 ? (
            <>
              <ul className="space-y-3 mb-4">
                {cartItems.map((item) => (
                  <li key={item.id} className="flex justify-between items-center text-gray-700 text-sm border-b pb-2">
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500">{item.description}</div>
                    </div>
                    <div className="font-semibold">${item.price.toFixed(2)}</div>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between items-center text-lg font-bold pt-4 border-t">
                <span>{dictionary.checkout_page.total_label}:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </>
          ) : (
            <p className="text-gray-600">{dictionary.checkout_page.empty_cart_message}</p>
          )}
				</div>
			</div>
		</div>
	);
}