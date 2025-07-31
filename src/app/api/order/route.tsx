import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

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
    console.error("orders API: Server configuration is incomplete.");
    return NextResponse.json({ message: "Server configuration error." }, { status: 500 });
  }

  // JWT Verification (from jwtToken cookie)
  let authToken: string | undefined;
  try {
    const rawCookieHeader = req.headers.get('cookie');
    const cookies = parseCookies(rawCookieHeader);
    authToken = cookies.get('jwtToken');

    if (!authToken) {
      console.warn("orders API: JWT not found in Next.js cookies object after parsing.");
      return NextResponse.json({ message: 'Authentication token is missing from cookies.' }, { status: 401 });
    }

    // Use jsonwebtoken for verification
    jwt.verify(authToken, jwtSecret, { algorithms: ['HS256'] }); // Pass the raw string secret directly
    
  } catch (error: unknown) {
    console.error("orders API: JWT Verification failed:", error);
    if (error instanceof jwt.TokenExpiredError) {
      return NextResponse.json({ message: 'Invalid or expired token.' }, { status: 401 });
    } else if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ message: `Invalid token: ${error.message}` }, { status: 401 });
    }
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }


  try {
    const orderData = await req.json();

    const response = await fetch(`${strapiUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${strapiToken}`,
      },
      body: JSON.stringify({ data: orderData }),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error("orders API: Error from Strapi:", responseData);
      const errorMessage = responseData.error?.message || "Failed to create order in Strapi.";
      return NextResponse.json({ message: errorMessage }, { status: response.status });
    }

    return NextResponse.json(responseData.data);

  } catch (error: unknown) {
    console.error("orders API: An unexpected error occurred:", error);
    return NextResponse.json({ message: "An internal server error occurred." }, { status: 500 });
  }
}