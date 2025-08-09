import { NextResponse } from 'next/server';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: Request) {
  if (!STRAPI_API_URL) {
    console.error('auth/register API: NEXT_PUBLIC_API_URL is not defined in environment variables.');
    return NextResponse.json(
      { message: 'Server configuration error: Strapi API URL missing.' },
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