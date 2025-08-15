import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { CartItem} from '@/app/core/types';
import { sendOrderConfirmation } from '@/app/utils/sendOrderConfirmationEmail';


// The token only reliably contains the user ID.
interface DecodedToken extends JwtPayload {
  id: number;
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

    if (typeof payload === 'string') {
      return NextResponse.json({ message: 'Invalid token payload format.' }, { status: 401 });
    }
    
    decoded = payload as DecodedToken;

  } catch (error: unknown) {
    console.error("Authentication failed:", error);
    return NextResponse.json({ message: 'Authentication failed.' }, { status: 500 });
  }

  try {
    const userResponse = await fetch(`${strapiUrl}/api/users/${decoded.id}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${strapiToken}` },
    });

    if (!userResponse.ok) {
      throw new Error(`Failed to fetch user data from Strapi.`);
    }
    const strapiUser = await userResponse.json();
    
    // Destructuring to receive data from the request body.
    const { paymentIntentId, cartItems, appliedPromo, locale } = await req.json();

    if (!paymentIntentId || !cartItems) {
      return NextResponse.json({ message: 'Missing paymentIntentId or cartItems' }, { status: 400 });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      throw new Error(`PaymentIntent not successful. Status: ${paymentIntent.status}`);
    }

    const totalAmount = cartItems.reduce((sum: number, item: CartItem) => sum + (item.price || 0), 0);
    
    const experiencesToSave = cartItems.map((item: CartItem) => ({
      name: item.name,
      slug: item.id,
      type: item.type,
      price: item.price,
      entries: item.type === 'Sweepstakes' ? item.entries : undefined,
      description: item.description,
      experienceDocumentId: item.experienceDocumentId,
    }));

    const dataToSave = {
      transactionId: paymentIntent.id,
      customerName: strapiUser.username,
      customerEmail: strapiUser.email,
      users_permissions_user: decoded.id,
      paymentMethod: 'Stripe',
      amount: totalAmount,
      experiences: experiencesToSave,
    };

    
    const response = await fetch(`${strapiUrl}/api/orders?populate=*`, {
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

    // If a referral code was used, create a free entry for the code's owner.
    if (appliedPromo?.type === 'Referral') {
      try {
        // 1. Fetch the referral code and populate the related user data (the owner).
        const referralCodeResponse = await fetch(`${strapiUrl}/api/referral-codes?filters[code][$eq]=${appliedPromo.code}&populate[users_permissions_user]=true`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${strapiToken}` },
        });

        if (referralCodeResponse.ok) {
          const referralCodeData = await referralCodeResponse.json();
          
          // 2. Extract the owner's email from the populated data.
          const referralOwnerEmail = referralCodeData.data[0].users_permissions_user.email;

          if (referralOwnerEmail) {
            // 3. Find the first sweepstakes item in the cart to associate the free entry with.
            const sweepstakesItem = cartItems.find((item: CartItem) => item.type === 'Sweepstakes');

            // Calculate bonus entries
            let bonusEntries = 0;
            if (sweepstakesItem && sweepstakesItem.entries && appliedPromo.value > 0) {
              const totalEntriesReceived = sweepstakesItem.entries; 
              const originalEntries = totalEntriesReceived / (1 + appliedPromo.value / 100);
              bonusEntries = Math.round(originalEntries * (appliedPromo.value / 100));
            }
            
            // 4. Construct the payload to match your 'Free Entry' schema.
            const freeEntryPayload = {
              data: {
                email: referralOwnerEmail,
                experience: sweepstakesItem?.name || 'N/A',
                slug: sweepstakesItem?.id || 'N/A',
                source: "Referral Code",
                freeEntries: bonusEntries,
                language: locale
              },
            };

            console.log('Free Entry Payload:', JSON.stringify(freeEntryPayload, null, 2));
            
            // 5. Create the free entry record in Strapi for the referral code owner
            const freeEntryResponse = await fetch(`${strapiUrl}/api/free-entries`, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${strapiToken}`,
              },
              body: JSON.stringify(freeEntryPayload),
            });
            
            if (!freeEntryResponse.ok) {
              const errorBody = await freeEntryResponse.json();
              console.error('Failed to create free entry for referral owner:', JSON.stringify(errorBody, null, 2));
            }
          } else {
            console.error('Could not find email for referral code owner.');
          }
        }
      } catch (e) {
        console.error('Error processing referral bonus:', e);
      }
    }

    // Send the email confirmation
    await sendOrderConfirmation(strapiUser.email, responseData.data, locale);

    return NextResponse.json({ success: true, order: responseData.data });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "An unexpected server error occurred.";
    return NextResponse.json({ message: errMsg }, { status: 500 });
  }
}