import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import jwt from 'jsonwebtoken';
import { CartItem, User } from '../../core/types';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil"
});

// Helper function to parse cookies from the raw 'Cookie' header string
function parseCookies(cookieString: string | null): Map<string, string> {
  const cookiesMap = new Map<string, string>();
  if (!cookieString) return cookiesMap;

  cookieString.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    const name = decodeURIComponent(parts[0].trim());
    const value = decodeURIComponent(parts.slice(1).join('=')).trim();
    cookiesMap.set(name, value);
  });
  return cookiesMap;
}

export async function POST(req: NextRequest) {
  const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
  const strapiToken = process.env.STRAPI_API_TOKEN;
  const jwtSecret = process.env.STRAPI_JWT_SECRET;

  if (!strapiUrl || !strapiToken || !jwtSecret) {
    console.error("confirm-stripe-order API: Server configuration incomplete (URL, Token, or JWT Secret missing).");
    return NextResponse.json({ message: "Server configuration error." }, { status: 500 });
  }

  let decoded: any;
  try {
    const rawCookieHeader = req.headers.get('cookie'); // Get the raw 'Cookie' header string
    const cookies = parseCookies(rawCookieHeader);
    const authToken = cookies.get('jwtToken'); // Get JWT using our custom parser

    if (!authToken) {
      console.warn("confirm-stripe-order API: Authentication token is missing from raw cookie header after parsing.");
      return NextResponse.json({ message: 'Authentication token is missing from cookies.' }, { status: 401 });
    }

    decoded = jwt.verify(authToken, jwtSecret, { algorithms: ['HS256'] }); // Pass the raw string secret directly
    
  } catch (error: unknown) {
    console.error("confirm-stripe-order API: JWT Verification failed (Final Solution):", error);
    if (error instanceof jwt.TokenExpiredError) {
      return NextResponse.json({ message: 'Authentication failed: Token expired.' }, { status: 401 });
    } else if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ message: `Authentication failed: ${error.message}. Signature might be invalid.` }, { status: 401 });
    }
    return NextResponse.json(
      { message: (error instanceof Error ? `Authentication failed: ${error.message}` : 'Authentication failed.') },
      { status: 401 }
    );
  }

  try {
    // --- Step 1: Get User Details from Strapi using the verified ID ---
    const userResponse = await fetch(`${strapiUrl}/api/users/${decoded.id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${strapiToken}`,
      },
    });

    if (!userResponse.ok) {
        throw new Error(`Failed to fetch user data from Strapi. Status: ${userResponse.status}`);
    }
    const strapiUser = await userResponse.json();

    // 2. Process the payment with Stripe
    const { paymentIntentId, cartItems, user }: { paymentIntentId: string; cartItems: CartItem[]; user: User } = await req.json();

    if (!paymentIntentId || !cartItems || !user) {
      return NextResponse.json({ message: "Missing required order information." }, { status: 400 });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      throw new Error('Stripe payment was not successful.');
    }

    // 3. Prepare order data using verified user details
    const totalAmount = cartItems.reduce((sum: number, item: CartItem) => sum + item.price, 0);
    
    const dataToSave = {
      transactionId: paymentIntent.id,
      paymentMethod: 'Stripe',
      amount: totalAmount,
      experiences: JSON.stringify(cartItems),
      customerName: strapiUser.username, //user.username,
      customerEmail: strapiUser.email, //user.email,
      users_permissions_user: decoded.id, //user.id,
    };

    console.log("Stripe - Data to Save:", dataToSave);

    // 4. Save order to Strapi
    const response = await fetch(`${strapiUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${strapiToken}`,
      },
      body: JSON.stringify({ data: dataToSave }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error("confirm-stripe-order API: Error from Strapi when creating order:", errorData);
        const strapiErrorMessage = errorData?.error?.message || "Failed to save order to Strapi.";
        throw new Error(strapiErrorMessage);
    }

    const strapiOrder = await response.json();
    return NextResponse.json({ success: true, order: strapiOrder.data });

  } catch (error: unknown) {
    console.error("confirm-stripe-order API: Error confirming Stripe order:", error);
    return NextResponse.json(
      { message: (error instanceof Error ? error.message : "An internal server error occurred.") }, 
      { status: 500 }
    );
  }
}