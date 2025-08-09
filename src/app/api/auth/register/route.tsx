import { NextResponse } from 'next/server';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_API_URL;
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

// Helper function to generate a random alphanumeric code
function generateReferralCode(length: number = 6): string {
  return Math.random().toString(36).substring(2, 2 + length).toUpperCase();
}

export async function POST(request: Request) {
  if (!STRAPI_API_URL || !STRAPI_API_TOKEN) {
    console.error('auth/register API: NEXT_PUBLIC_API_URL or STRAPI_API_TOKEN is not defined in environment variables.');
    return NextResponse.json(
      { message: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required.' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const username = email.split('@')[0] + `_${Date.now()}`;

    const strapiResponse = await fetch(`${STRAPI_API_URL}/api/auth/local/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
				username: username,
        email,
        password,
      }),
    });

    const strapiData = await strapiResponse.json();

    if (!strapiResponse.ok) {
      console.error('auth/register API: Error from Strapi during registration:', strapiData);
      const errorMessage = strapiData.error?.message || 'Failed to register with Strapi.';
      return NextResponse.json(
        { message: errorMessage },
        { status: strapiResponse.status }
      );
    }

    // After user is created, generate their referral code
    const newlyCreatedUser = strapiData.user;
    if (newlyCreatedUser) {
      try {
        console.log(`Creating referral code for user ID: ${newlyCreatedUser.id}`);
        const referralCode = generateReferralCode();
        const referralCodeUrl = new URL('/api/referral-codes', STRAPI_API_URL);

        const referralResponse = await fetch(referralCodeUrl.toString(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${STRAPI_API_TOKEN}`,
          },
          body: JSON.stringify({
            data: {
              code: referralCode,
              value: 10,
              users_permissions_user: newlyCreatedUser.id,
            }
          }),
        });

        if (!referralResponse.ok) {
          const errorBody = await referralResponse.json();
          console.error("Strapi Error creating referral code:", JSON.stringify(errorBody, null, 2));
          // We don't throw an error here to avoid blocking the user registration
        } else {
          console.log(`Successfully created referral code for user ID: ${newlyCreatedUser.id}`);
        }
      } catch (referralError) {
        console.error(`Failed to create referral code for user ID: ${newlyCreatedUser.id}`, referralError);
      }
    }

    return NextResponse.json(
      { message: 'User registered successfully!', user: strapiData.user, jwt: strapiData.jwt },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('auth/register API: API Route Error during registration:', error);
    return NextResponse.json(
      { message: (error instanceof Error ? error.message : 'An internal server error occurred during registration.') },
      { status: 500 }
    );
  }
}