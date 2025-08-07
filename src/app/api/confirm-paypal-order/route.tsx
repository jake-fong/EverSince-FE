// /api/confirm-paypal-order/route.tsx

import { NextRequest, NextResponse } from 'next/server';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { CartItem } from '@/app/core/types';

interface DecodedToken extends JwtPayload {
  id: number;
  username: string;
  email: string;
}

// Unchanged helper functions
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET;
const paypalBaseUrl = "https://api-m.sandbox.paypal.com";
async function generateAccessToken() {
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString("base64");
  const response = await fetch(`${paypalBaseUrl}/v1/oauth2/token`, {
    method: "POST", body: "grant_type=client_credentials", headers: { Authorization: `Basic ${auth}` },
  });
  if (!response.ok) throw new Error("Failed to generate PayPal access token");
  const data = await response.json();
  return data.access_token;
}
async function captureOrder(orderID: string) {
  const accessToken = await generateAccessToken();
  const response = await fetch(`${paypalBaseUrl}/v2/checkout/orders/${orderID}/capture`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    const errorDetails = await response.json();
    throw new Error(`Failed to capture PayPal order. Details: ${JSON.stringify(errorDetails)}`);
  }
  return response.json();
}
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
    console.error("PayPal confirm API: JWT Verification failed:", error);
    if (error instanceof jwt.TokenExpiredError) {
      return NextResponse.json({ message: 'Token has expired.' }, { status: 401 });
    } else if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ message: `Invalid token: ${error.message}` }, { status: 401 });
    }
    return NextResponse.json({ message: 'Authentication failed.' }, { status: 500 });
  }

  try {
    const { orderID, cartItems } = await req.json();

    if (!orderID || !cartItems) {
      return NextResponse.json({ message: 'Missing orderID or cartItems' }, { status: 400 });
    }
    
    const captureData = await captureOrder(orderID);
    if (captureData.status !== 'COMPLETED') {
      throw new Error(`PayPal payment not completed. Status: ${captureData.status}`);
    }

    const totalAmount = cartItems.reduce((sum: number, item: CartItem) => sum + (item.price || 0), 0);
    
    const dataToSave = {
      transactionId: captureData.id,
      paymentMethod: 'PayPal',
      amount: totalAmount,
      experiences: JSON.stringify(cartItems),
      customerName: captureData.payer.name.given_name || decoded.username,
      customerEmail: decoded.email,
      users_permissions_user: decoded.id,
    };

    console.log("PayPal - Data to Save:", dataToSave);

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