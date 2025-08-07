import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'; // IMPORT jsonwebtoken library
import { CartItem, User } from '../../core/types';

const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;
const base = "https://api-m.sandbox.paypal.com";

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

const generateAccessToken = async () => {
  try {
    if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
      throw new Error("MISSING_API_CREDENTIALS");
    }
    const auth = Buffer.from(
      PAYPAL_CLIENT_ID + ":" + PAYPAL_CLIENT_SECRET,
    ).toString("base64");
    const response = await fetch(`${base}/v1/oauth2/token`, {
      method: "POST",
      body: "grant_type=client_credentials",
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get access token: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return data.access_token;
  } catch (error: unknown) {
    console.error("confirm-paypal-order API: Failed to generate Access Token:", error);
    return undefined;
  }
};

const captureOrder = async (orderID: string) => {
  const accessToken = await generateAccessToken();
  
  if (!accessToken) {
      throw new Error("PayPal access token could not be generated.");
  }

  const url = `${base}/v2/checkout/orders/${orderID}/capture`;
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });
  
  return response.json();
};

export async function POST(req: NextRequest) {
  const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
  const strapiToken = process.env.STRAPI_API_TOKEN;
  const jwtSecret = process.env.STRAPI_JWT_SECRET;

  if (!strapiUrl || !strapiToken || !jwtSecret) {
    return NextResponse.json({ message: "Server configuration error." }, { status: 500 });
  }

  let decoded: any;
  try {
    const rawCookieHeader = req.headers.get('cookie');
    const cookies = parseCookies(rawCookieHeader);
    const authToken = cookies.get('jwtToken'); // Get JWT using our custom parser

    if (!authToken) {
      console.warn("confirm-paypal-order API: Authentication token is missing from cookies.");
      return NextResponse.json({ message: 'Authentication token is missing from cookies.' }, { status: 401 });
    }

    jwt.verify(authToken, jwtSecret, { algorithms: ['HS256'] }); // Pass the raw string secret directly
    
  } catch (error: unknown) {
    console.error("confirm-paypal-order API: JWT Verification failed:", error);
    if (error instanceof jwt.TokenExpiredError) {
      return NextResponse.json({ message: 'Authentication failed: Token expired.' }, { status: 401 });
    } else if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ message: `Authentication failed: ${error.message}. Signature might be invalid.` }, { status: 401 });
    }
    return NextResponse.json(
      { message: (error instanceof Error ? `Authentication failed: ${error.message}` : 'Authentication failed.') },
      { status: 500 }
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

    // 2. Process the payment with PayPal
    const { orderID, cartItems, user }: { orderID: string; cartItems: CartItem[]; user: User } = await req.json();

    if (!orderID || !cartItems || !user) {
      return NextResponse.json({ message: "Missing required order information." }, { status: 400 });
    }

    const captureData = await captureOrder(orderID);

    if (captureData.status !== 'COMPLETED') {
      const paypalErrorMessage = captureData.details?.[0]?.issue || 'PayPal payment was not successful.';
      throw new Error(paypalErrorMessage);
    }

    // 3. Prepare order data using verified user details
    const totalAmount = cartItems.reduce((sum: number, item: CartItem) => sum + item.price, 0);

    const dataToSave = {
      transactionId: captureData.id,
      paymentMethod: 'PayPal',
      amount: totalAmount,
      experiences: JSON.stringify(cartItems),
      customerName: strapiUser.username,
      customerEmail: strapiUser.email,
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

    if (!response.ok) {
        const errorData = await response.json();
        console.error("confirm-paypal-order API: Error from Strapi when creating order:", errorData);
        const strapiErrorMessage = errorData?.error?.message || "Failed to save order to Strapi.";
        throw new Error(strapiErrorMessage);
    }

    const strapiOrder = await response.json();
    return NextResponse.json({ success: true, order: strapiOrder.data });

  } catch (error: unknown) {
    console.error("confirm-paypal-order API: Error confirming PayPal order:", error);
    return NextResponse.json(
      { message: (error instanceof Error ? error.message : "An internal server error occurred.") },
      { status: 500 }
    );
  }
}