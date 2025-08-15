import { NextResponse } from 'next/server';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: Request) {
  // Ensure the Strapi API URL is configured.
  if (!STRAPI_API_URL) {
    console.error('auth/reset-password API: NEXT_PUBLIC_API_URL is not defined in environment variables.');
    return NextResponse.json(
      { message: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    const { code, password, passwordConfirmation } = await request.json();

    // Validate that a reset token and a new password were provided.
    if (!code || !password || !passwordConfirmation) {
      return NextResponse.json(
        { message: 'Reset token, password, and password confirmation are required.' },
        { status: 400 }
      );
    }

    // Ensure the passwords match.
    if (password !== passwordConfirmation) {
      return NextResponse.json(
        { message: 'Passwords do not match.' },
        { status: 400 }
      );
    }
    
    // Construct the URL for the Strapi reset-password endpoint.
    const strapiEndpoint = `${STRAPI_API_URL}/api/auth/reset-password`;

    // Make the POST request to the Strapi backend.
    const strapiResponse = await fetch(strapiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, password, passwordConfirmation }),
    });

    const strapiData = await strapiResponse.json();

    if (!strapiResponse.ok) {
      // Log the error from Strapi for debugging purposes.
      console.error('auth/reset-password API: Error from Strapi:', strapiData);
      const errorMessage = strapiData.error?.message || 'Failed to reset password.';
      return NextResponse.json(
        { message: errorMessage },
        { status: strapiResponse.status }
      );
    }

    // Return the successful response from Strapi.
    return NextResponse.json(
      { message: strapiData.message || 'Password reset successfully!' },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('auth/reset-password API: API Route Error:', error);
    return NextResponse.json(
      { message: (error instanceof Error ? error.message : 'An internal server error occurred.') },
      { status: 500 }
    );
  }
}
