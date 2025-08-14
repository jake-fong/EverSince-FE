// src/app/components/stripe/stripeElement.tsx
'use client'
import React, { useEffect, useState } from 'react'
import {
    useStripe,
    useElements,
    PaymentElement,
} from "@stripe/react-stripe-js";

import { User, AppliedPromo, CartItem } from '../../core/types';

interface StripeElementProps {
    totalAmount: number;
    jwt: string | null;
    user: User | null;
		cartItems: CartItem[];
		appliedPromo: AppliedPromo | null;
}

const StripeElement = ({ totalAmount, jwt, user, cartItems, appliedPromo }: StripeElementProps) => {
    const stripe = useStripe();
    const elements = useElements();
    const [errorMessage, setErrorMessage] = useState<string>();
    const [clientSecret, setClientSecret] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Only create a payment intent if total is > 0 and user data is available (JWT is in HttpOnly cookie)
        if (totalAmount > 0 && user) {
            const requestHeaders = {
                "Content-Type": "application/json",
                'Authorization': `Bearer ${jwt}`,
            };

            console.log('StripeElement: Headers constructed for fetch:', requestHeaders);

            fetch(`${process.env.NEXT_PUBLIC_WEB_URL}/api/stripe-payment`, {
                method: "POST",
                headers: requestHeaders,
                body: JSON.stringify({ amount: Math.round(totalAmount * 100) }),
            })
                .then((res) => {
                    if (!res.ok) {
                        return res.json().then(err => { throw new Error(err.error || 'Failed to create payment intent'); });
                    }
                    return res.json();
                })
                .then((data) => setClientSecret(data.clientSecret))
                .catch((error) => {
                    console.error("StripeElement: Error creating payment intent:", error);
                    setErrorMessage(error.message || "Failed to initialize payment. Please try again.");
                });
        } else if (totalAmount > 0 && !user) {
            setErrorMessage("User data missing. Please log in to proceed.");
        }
    }, [totalAmount, user, jwt]); // Depend on user, not jwt here

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            if (!stripe || !elements || !clientSecret) return;

						try {
							localStorage.setItem('pendingOrderCart', JSON.stringify(cartItems));
							localStorage.setItem('pendingOrderPromo', JSON.stringify(appliedPromo));
            } catch (storageError) {
							console.error("Failed to save order to localStorage", storageError);
							setErrorMessage("Could not prepare your order. Please try again.");
							setLoading(false);
							return;
						}

            const { error: submitError } = await elements.submit();
            if (submitError) {
                setErrorMessage(submitError.message);
                setLoading(false);
                return;
            }

            const { error } = await stripe.confirmPayment({
                elements,
                clientSecret,
                confirmParams: {
                    return_url: `${process.env.NEXT_PUBLIC_WEB_URL}/checkout/success`,
                },
            });

            if (error) {
              // This part will only be reached if there is an immediate error.
							// If successful, the user is redirected and this code is not run.
							setErrorMessage(error.message);
							// Clear local storage if payment fails immediately
							localStorage.removeItem('pendingOrderCart');
							localStorage.removeItem('pendingOrderPromo');
            }
            
            setLoading(false);
        } catch (err: unknown) {
            console.error("StripeElement: An unexpected error occurred during payment confirmation:", err);
            setErrorMessage((err instanceof Error ? err.message : "An unexpected error occurred."));
            setLoading(false);
        }
    }

    return (
        <div className="flex justify-center py-6">
            <form className="flex w-full flex-col gap-6" onSubmit={handleSubmit}>
                <div className="flex flex-col gap-6">
                    {clientSecret && !errorMessage ? (
                        <PaymentElement />
                    ) : errorMessage ? (
                        <div className='text-xs text-red-600'>{errorMessage}</div>
                    ) : (
                        <div className='h-10 w-full bg-gray-200 rounded animate-pulse'></div>
                    )}

                    <button disabled={!stripe || loading || !clientSecret || !!errorMessage} className="px-4 py-3 w-full text-sm text-white bg-black disabled:opacity-50 cursor-pointer">
                        {!loading ? "Pay Now" : "Processing..."}
                    </button>
                </div>
            </form>
        </div>
    )
};
export default StripeElement;