import { NextResponse } from 'next/server';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: Request) {
  // Ensure the Strapi API URL is configured.
  if (!STRAPI_API_URL) {
    console.error('auth/forgot-password API: NEXT_PUBLIC_API_URL is not defined in environment variables.');
    return NextResponse.json(
      { message: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    const { email, locale } = await request.json();

    // Validate that an email was provided.
    if (!email) {
      return NextResponse.json(
        { message: 'Email is required.' },
        { status: 400 }
      );
    }
    
    // Construct the URL for the Strapi forgot-password endpoint.
    const strapiEndpoint = `${STRAPI_API_URL}/api/auth/forgot-password`;
    
    // Make the POST request to the Strapi backend.
    const strapiResponse = await fetch(strapiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    // We don't want to expose if an email exists or not for security reasons.
    // The message should be generic whether the request was successful or not.
    // Strapi's API handles this by always returning a 200 OK with a generic message.
    if (!strapiResponse.ok) {
        // Log the error from Strapi for debugging purposes, but return a generic message to the client.
        const strapiData = await strapiResponse.json();
        console.error('auth/forgot-password API: Error from Strapi:', strapiData);
        return NextResponse.json(
          { message: 'If an account with that email exists, we have sent a password reset link.' },
          { status: 200 } // Always return 200 to prevent user enumeration
        );
    }

    // Strapi returns a success message by default.
    return NextResponse.json(
      { message: 'If an account with that email exists, we have sent a password reset link.' },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('auth/forgot-password API: API Route Error:', error);
    return NextResponse.json(
      { message: (error instanceof Error ? error.message : 'An internal server error occurred.') },
      { status: 500 }
    );
  }
}
