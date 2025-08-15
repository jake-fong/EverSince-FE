import { NextRequest, NextResponse } from 'next/server';

const KLAVIYO_LIST_ID = process.env.NEXT_PUBLIC_KLAVIYO_LIST_ID;
const KLAVIYO_API_KEY = process.env.NEXT_PUBLIC_KLAVIYO_PRIVATE_KEY;

export async function POST(req: NextRequest) {
  if (!KLAVIYO_API_KEY || !KLAVIYO_LIST_ID) {
    console.error('Klaviyo API Key or List ID not set. Skipping subscription.');
    return NextResponse.json({ message: 'Server configuration error.' }, { status: 500 });
  }

  try {
    const { email, firstName, lastName, locale, signupSource, signupUrl } = await req.json();
    const klaviyoApiRevision = '2024-07-15';
    let profileId;

    console.log(`API Route: Received locale from client: ${locale}`);

    // Convert the locale to a specific BCP 47 format if necessary
    let formattedLocale = locale;
    if (locale === 'en') {
      formattedLocale = 'en-US';
    }
    // The `zh-Hant` value is already a valid BCP 47 tag.

    // Step 1: Attempt to create the profile. If it exists, get the existing ID.
    console.log('API Route: Step 1 - Creating/fetching Klaviyo profile.');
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
            first_name: firstName,
            last_name: lastName,
            locale: formattedLocale,
            properties: {
              signup_source: signupSource,
              signup_url: signupUrl
            }
          },
        },
      }),
    });

    if (!profileResponse.ok) {
        const errorBody = await profileResponse.json();
        if (profileResponse.status === 409 && errorBody.errors?.[0]?.code === 'duplicate_profile') {
            profileId = errorBody.errors[0].meta.duplicate_profile_id;
            console.warn(`API Route: Klaviyo profile for ${email} already exists. Using existing ID: ${profileId}`);

            const updateProfileUrl = `https://a.klaviyo.com/api/profiles/${profileId}`;
            const updateResponse = await fetch(updateProfileUrl, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Klaviyo-API-Key ${KLAVIYO_API_KEY}`,
                    'accept': 'application/json',
                    'content-type': 'application/json',
                    'revision': klaviyoApiRevision,
                },
                body: JSON.stringify({
                    data: {
                        type: 'profile',
                        id: profileId,
                        attributes: {
                          locale: formattedLocale
                        }
                    }
                }),
            });

            if (!updateResponse.ok) {
                const updateErrorBody = await updateResponse.json();
                console.error("API Route: Klaviyo Profile Update Error:", JSON.stringify(updateErrorBody, null, 2));
            } else {
                console.log(`API Route: Successfully updated existing profile ${profileId} with locale.`);
            }

        } else {
            console.error("API Route: Klaviyo Profile Creation API Error:", JSON.stringify(errorBody, null, 2));
            return NextResponse.json({ message: 'Failed to create user profile in Klaviyo.' }, { status: profileResponse.status });
        }
    } else {
        const profileData = await profileResponse.json();
        profileId = profileData.data.id;
        console.log(`API Route: Successfully created new Klaviyo profile with ID: ${profileId}`);
    }

    // Step 2: Add the profile to the list
    console.log('API Route: Step 2 - Adding profile to list.');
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
      console.error("API Route: Klaviyo Add to List API Error:", JSON.stringify(errorBody, null, 2));
      return NextResponse.json({ message: 'Failed to subscribe user to Klaviyo list.' }, { status: klaviyoResponse.status });
    }
    console.log('API Route: Successfully added profile to list.');

    // Step 3: Set subscribed status
    console.log('API Route: Step 3 - Setting subscribed status.');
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
      console.error("API Route: Klaviyo Set Status API Error:", JSON.stringify(errorBody, null, 2));
      return NextResponse.json({ message: 'Failed to set user status to subscribed.' }, { status: statusResponse.status });
    }
    console.log('API Route: Successfully set profile status to SUBSCRIBED.');

    return NextResponse.json({ message: 'User subscribed successfully to Klaviyo.', profileId: profileId }, { status: 200 });

  } catch (error) {
    console.error('API Route: An internal server error occurred.', error);
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}