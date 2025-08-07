// /api/confirm-stripe-order/route.tsx

import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { CartItem } from '@/app/core/types';

interface DecodedToken extends JwtPayload {
  id: number;
  username: string;
  email: string;
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2025-07-30.basil',
});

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
    console.error("Stripe confirm API: Server configuration is incomplete.");
    return NextResponse.json({ message: "Server configuration error." }, { status: 500 });
  }
  
  let decoded: DecodedToken;
  try {
    const rawCookieHeader = req.headers.get('cookie');
    const cookies = parseCookies(rawCookieHeader);
    const authToken = cookies.get('jwtToken');

    if (!authToken) {
      return NextResponse.json({ message: 'Authentication token is missing.' }, { status: 401 });
    }
    
    const payload = jwt.verify(authToken, jwtSecret, { algorithms: ['HS256'] });

    // --- FIX: Check if the decoded payload is an object and not a string ---
    if (typeof payload === 'string') {
      return NextResponse.json({ message: 'Invalid token payload format.' }, { status: 401 });
    }
    
    decoded = payload as DecodedToken;

  } catch (error: unknown) {
    console.error("Stripe confirm API: JWT Verification failed:", error);
    if (error instanceof jwt.TokenExpiredError) {
      return NextResponse.json({ message: 'Token has expired.' }, { status: 401 });
    } else if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ message: `Invalid token: ${error.message}` }, { status: 401 });
    }
    return NextResponse.json({ message: 'Authentication failed.' }, { status: 500 });
  }

  try {
    const { paymentIntentId, cartItems } = await req.json();

    if (!paymentIntentId || !cartItems) {
      return NextResponse.json({ message: 'Missing paymentIntentId or cartItems' }, { status: 400 });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      throw new Error(`PaymentIntent not successful. Status: ${paymentIntent.status}`);
    }

    const totalAmount = cartItems.reduce((sum: number, item: CartItem) => sum + (item.price || 0), 0);
    
    const dataToSave = {
      transactionId: paymentIntent.id,
      paymentMethod: 'Stripe',
      amount: totalAmount,
      experiences: JSON.stringify(cartItems),
      customerName: decoded.username,
      customerEmail: decoded.email,
      users_permissions_user: decoded.id,
    };
    
    console.log("Stripe - Data to Save:", dataToSave);
    
    const response = await fetch(`${strapiUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${strapiToken}`,
      },
      body: JSON.stringify({ data: dataToSave }),
    });

    const responseData = await response.json();
    
    if (!response.ok) {
      const errorMessage = responseData.error?.message || "Failed to create order in Strapi.";
      return NextResponse.json({ message: errorMessage }, { status: response.status });
    }

    return NextResponse.json({ success: true, order: responseData.data });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "An unexpected server error occurred.";
    return NextResponse.json({ message: errMsg }, { status: 500 });
  }
}