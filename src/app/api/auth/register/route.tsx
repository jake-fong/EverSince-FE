import { NextResponse } from 'next/server';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_API_URL;
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;
const KLAVIYO_LIST_ID = process.env.NEXT_PUBLIC_KLAVIYO_LIST_ID
const KLAVIYO_API_KEY = process.env.NEXT_PUBLIC_KLAVIYO_PRIVATE_KEY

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
    const { email, password, locale} = await request.json();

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
        }
        } catch (referralError) {
          console.error(`Failed to create referral code for user ID: ${newlyCreatedUser.id}`, referralError);
        }

      // Subscribe new user to Klaviyo mailing list
      if (KLAVIYO_API_KEY && KLAVIYO_LIST_ID) {
        try {
          const klaviyoApiRevision = '2024-07-15';
          let profileId;

          let formattedLocale = locale;
          if (locale === 'en') {
            formattedLocale = 'en-US';
          }

          // 1: Attempt to create the profile. If it exists, get the existing ID.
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
                },
              },
            }),
          });

          if (!profileResponse.ok) {
            const errorBody = await profileResponse.json();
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

          // 2: Add the profile to the list
          const klaviyoUrl = `https://a.klaviyo.com/api/lists/${KLAVIYO_LIST_ID}/relationships/profiles/`;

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