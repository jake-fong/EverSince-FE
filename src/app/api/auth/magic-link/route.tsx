import { NextRequest, NextResponse } from 'next/server';
import { Magic } from '@magic-sdk/admin';
import 'server-only';

const MAGIC_SECRET_KEY = process.env.MAGIC_SECRET_KEY;
const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL;
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;
const KLAVIYO_LIST_ID = process.env.NEXT_PUBLIC_KLAVIYO_LIST_ID
const KLAVIYO_API_KEY = process.env.NEXT_PUBLIC_KLAVIYO_PRIVATE_KEY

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
    let locale = 'en';
    try {
      const body = await req.json();
      if (body.locale) {
        locale = body.locale;
      }
    } catch (error: unknown) {
      console.warn("Could not parse request body for locale, using default.");
      return NextResponse.json(error instanceof Error ? error.message : 'Failed to parse request body.', { status: 400 });
    }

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

      } catch (referralError) {
        console.error(`Failed to create referral code for user ID: ${newlyCreatedUser.id}`, referralError);
      }

      // Subscribe new user to Klaviyo
      if (KLAVIYO_API_KEY && KLAVIYO_LIST_ID) {
        try {
          const klaviyoApiRevision = '2024-07-15'; 
          let profileId;

          let formattedLocale = locale;
          if (locale === 'en') {
            formattedLocale = 'en-US';
          }

          // Step 1: Create or get the profile
          const profileUrl = `https://a.klaviyo.com/api/profiles/`;

          const profileResponse = await fetch(profileUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Klaviyo-API-Key ${KLAVIYO_API_KEY}`,
              'accept': 'application/json',
              'content-type': 'application/json',
              'revision': klaviyoApiRevision,
            },
            body: JSON.stringify({
              data: {
                type: 'profile',
                attributes: {
                  email: email,
                  locale: formattedLocale,
                }
              }
            }),
          });

          if (!profileResponse.ok) {
            const errorBody = await profileResponse.json();
            // Check specifically for the duplicate profile error
            if (profileResponse.status === 409 && errorBody.errors?.[0]?.code === 'duplicate_profile') {
              profileId = errorBody.errors[0].meta.duplicate_profile_id;
              console.warn(`Klaviyo profile for ${email} already exists. Using existing ID: ${profileId}`);
            } else {
              console.error("Klaviyo Profile Creation API Error:", JSON.stringify(errorBody, null, 2));
              throw new Error('Failed to create user profile in Klaviyo.');
            }
          } else {
            const profileData = await profileResponse.json();
            profileId = profileData.data.id;
          }

          // Step 2: Add the created profile to the list
          const klaviyoUrl = `https://a.klaviyo.com/api/lists/${KLAVIYO_LIST_ID}/relationships/profiles`;

          const klaviyoResponse = await fetch(klaviyoUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Klaviyo-API-Key ${KLAVIYO_API_KEY}`,
              'accept': 'application/json',
              'content-type': 'application/json',
              'revision': klaviyoApiRevision,
            },
            body: JSON.stringify({
              data: [
                {
                  type: 'profile',
                  id: profileId,
                },
              ],
            }),
          });

          if (!klaviyoResponse.ok) {
            const errorBody = await klaviyoResponse.json();
            console.error("Klaviyo API Error:", JSON.stringify(errorBody, null, 2));
            throw new Error('Failed to subscribe user to Klaviyo.');
          }

          // Step 3: Set subscribed status
          const statusUrl = `https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/`;

          const statusResponse = await fetch(statusUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Klaviyo-API-Key ${KLAVIYO_API_KEY}`,
              'accept': 'application/json',
              'content-type': 'application/json',
              'revision': klaviyoApiRevision,
            },
            body: JSON.stringify({
              data: {
                type: "profile-subscription-bulk-create-job",
                attributes: {
                  historical_import: false,
                  profiles: {
                    data: [
                      {
                        type: "profile",
                        id: profileId,
                        attributes: {
                          email: email,
                          subscriptions: {
                            email: {
                              marketing: {
                                consent: "SUBSCRIBED"
                              }
                            }
                          }
                        }
                      }
                    ]
                  }
                },
                relationships: {
                  list: {
                    data: {
                      type: "list",
                      id: KLAVIYO_LIST_ID
                    }
                  }
                }
              }
            }),
          });

          if (!statusResponse.ok) {
            const errorBody = await statusResponse.json();
            console.error("Klaviyo API Error:", JSON.stringify(errorBody, null, 2));
            throw new Error('Failed to set user status to subscribed');
          }

        } catch (klaviyoError) {
          console.error("Error during Klaviyo subscription:", klaviyoError);
        }
      } else {
        console.warn("Klaviyo API Key or List ID not set. Skipping subscription.");
      }

      user = newlyCreatedUser;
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
