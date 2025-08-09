// [path to your magic link api]/route.tsx

import { NextRequest, NextResponse } from 'next/server';
import { Magic } from '@magic-sdk/admin';
import 'server-only';

const MAGIC_SECRET_KEY = process.env.MAGIC_SECRET_KEY;
const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL;
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

if (!MAGIC_SECRET_KEY) {
  throw new Error('MAGIC_SECRET_KEY is not set in environment variables.');
}

const magic = new Magic(MAGIC_SECRET_KEY as string);

// Helper function to generate a random alphanumeric code
function generateReferralCode(length: number = 6): string {
  return Math.random().toString(36).substring(2, 2 + length).toUpperCase();
}

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  if (!STRAPI_URL || !STRAPI_API_TOKEN) {
    console.error("magic-link API: Strapi URL or Token not configured on the server.");
    return NextResponse.json({ message: 'Server configuration error.' }, { status: 500 });
  }

  try {
    const didToken = req.headers.get('authorization')?.substring(7);
    if (!didToken) {
      return NextResponse.json({ message: 'Authorization header is missing' }, { status: 401 });
    }

    magic.token.validate(didToken);
    
    const { email } = await magic.users.getMetadataByToken(didToken); 
    
    if (!email) {
        throw new Error('Could not retrieve email from Magic token.');
    }

    const findUserUrl = new URL('/api/users', STRAPI_URL);
    findUserUrl.searchParams.set('filters[email][$eqi]', email);

    const findUserResponse = await fetch(findUserUrl.toString(), {
      headers: { 'Authorization': `Bearer ${STRAPI_API_TOKEN}` },
    });

    if (!findUserResponse.ok) throw new Error('Failed to query user data from Strapi.');
    
    const users = await findUserResponse.json();
    let user = users[0];

    // This block runs only if the user does not exist yet
    if (!user) {
      console.log(`magic-link API: User with email ${email} not found. Creating new user directly.`);
      
      const createUserUrl = new URL('/api/users', STRAPI_URL);
      const username = email.split('@')[0] + `_${Date.now()}`;
      
      const createUserResponse = await fetch(createUserUrl.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${STRAPI_API_TOKEN}`,
        },
        body: JSON.stringify({ 
            username, 
            email,
            password: Math.random().toString(36).slice(-12),
            confirmed: true,
            provider: 'local',
            role: 1 
        }),
      });

      if (!createUserResponse.ok) {
        const errorData = await createUserResponse.json();
        console.error("magic-link API: Error creating user directly in Strapi:", errorData.error);
        throw new Error(errorData.error?.message || 'Failed to create user in Strapi.');
      }
      
      const newlyCreatedUser = await createUserResponse.json();

      try {
        console.log(`Creating referral code for user ID: ${newlyCreatedUser.id}`);
        const referralCode = generateReferralCode();
        const referralCodeUrl = new URL('/api/referral-codes', STRAPI_URL);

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
          throw new Error('Failed to create referral code in Strapi.');
        }

        console.log(`Successfully created referral code for user ID: ${newlyCreatedUser.id}`);
      } catch (referralError) {
        console.error(`Failed to create referral code for user ID: ${newlyCreatedUser.id}`, referralError);
      }

      user = newlyCreatedUser;
      console.log(`magic-link API: Successfully created and confirmed user with email ${email}`);
    }

    // This part runs for both existing and newly created users
    const jwtResponse = await fetch(`${STRAPI_URL}/api/magic-links/authenticate`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: user.id })
    });

    if (!jwtResponse.ok) {
        const errorBody = await jwtResponse.text();
        console.error("magic-link API: Strapi JWT authentication error:", errorBody);
        throw new Error('Could not authenticate with Strapi to get JWT.');
    }

    const { jwt } = await jwtResponse.json();

    return NextResponse.json({ jwt, user });

  } catch (error: unknown) {
    console.error('magic-link API: Magic callback error:', error);
    return NextResponse.json(error instanceof Error ? error.message : 'An internal server error occurred', { status: 500 });
  }
}
