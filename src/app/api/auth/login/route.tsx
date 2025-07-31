import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;

  if (!strapiUrl) {
    console.error("auth/login API: Strapi URL is not configured in environment variables.");
    return NextResponse.json(
      { message: "Server configuration error." },
      { status: 500 }
    );
  }

  try {
    const { identifier, password } = await req.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const strapiResponse = await fetch(`${strapiUrl}/api/auth/local`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ identifier, password }),
    });

    const strapiData = await strapiResponse.json();

    if (!strapiResponse.ok) {
      console.error('auth/login API: Error from Strapi during login:', strapiData);
      return NextResponse.json(
        { message: strapiData.error?.message || "Invalid credentials." },
        { status: strapiResponse.status }
      );
    }

    // --- CRITICAL FIX: Manually set the jwtToken cookie from Next.js server ---
    // Get the JWT from Strapi's response body
    const jwtToken = strapiData.jwt;
    if (!jwtToken) {
        console.error("auth/login API: JWT not received from Strapi upon successful login.");
        return NextResponse.json({ message: "Login successful but no token received." }, { status: 500 });
    }

    // Create a NextResponse object to set the cookie
    const response = NextResponse.json({
        jwt: jwtToken, // Still return JWT in body for frontend state (authContext)
        user: strapiData.user,
    });

    // Set the jwtToken as an HttpOnly cookie
    // Path: '/' makes it available to all API routes.
    // HttpOnly: true prevents client-side JS access (security best practice).
    // Secure: true only if you are on HTTPS (set to false for local HTTP dev).
    // SameSite: 'Lax' is a good default for security vs. usability.
    response.headers.set('Set-Cookie', `jwtToken=${jwtToken}; Path=/; HttpOnly; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax; ${process.env.NODE_ENV === 'production' ? 'Secure' : ''}`);
    
    console.log('auth/login API: Successfully set jwtToken cookie. Response:', response.headers.get('Set-Cookie'));
    // --- END CRITICAL FIX ---

    return response;

  } catch (error: unknown) {
    console.error("auth/login API: An unexpected error occurred during login:", error);
    return NextResponse.json(
      { message: (error instanceof Error ? error.message : "An internal server error occurred.") },
      { status: 500 }
    );
  }
}