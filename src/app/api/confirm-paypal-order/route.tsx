import { NextRequest, NextResponse } from 'next/server';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { CartItem } from '@/app/core/types';
import { sendOrderConfirmation } from '@/app/utils/sendOrderConfirmationEmail';

// The token only reliably contains the user ID.
interface DecodedToken extends JwtPayload {
	id: number;
}

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET;
const PAYPAL_BASE_URL = process.env.PAYPAL_API_BASE_URL;

async function generateAccessToken() {
	const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString("base64");
	const response = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
		method: "POST", body: "grant_type=client_credentials", headers: { Authorization: `Basic ${auth}` },
	});
	if (!response.ok) throw new Error("Failed to generate PayPal access token");
	const data = await response.json();
	return data.access_token;
}

async function captureOrder(orderID: string) {
	const accessToken = await generateAccessToken();
	const response = await fetch(`${PAYPAL_BASE_URL}/v2/checkout/orders/${orderID}/capture`, {
		method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
	});
	if (!response.ok) {
		const errorDetails = await response.json();
		throw new Error(`Failed to capture PayPal order. Details: ${JSON.stringify(errorDetails)}`);
	}
	return response.json();
}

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
		// --- Fetch the full user object from Strapi using the verified ID ---
		const userResponse = await fetch(`${strapiUrl}/api/users/${decoded.id}`, {
				method: 'GET',
				headers: { 'Authorization': `Bearer ${strapiToken}` },
		});

		if (!userResponse.ok) {
				throw new Error(`Failed to fetch user data from Strapi.`);
		}
		const strapiUser = await userResponse.json();

		const { orderID, cartItems, appliedPromo, locale } = await req.json();
		console.log('Received payload:', { orderID, cartItems, appliedPromo, locale });

		if ( !orderID || !cartItems || !locale ) {
			return NextResponse.json({ message: 'Missing orderID, cartItems or locale' }, { status: 400 });
		}
		
		const captureData = await captureOrder(orderID);
		if (captureData.status !== 'COMPLETED') {
			throw new Error(`PayPal payment not completed. Status: ${captureData.status}`);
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
			transactionId: captureData.id,
			customerName: strapiUser.username,
			customerEmail: strapiUser.email,
			users_permissions_user: decoded.id,
			paymentMethod: 'PayPal',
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

		// Free entry logic for referral codes
		if (appliedPromo?.type === 'Referral') {
			try {
				const populateQuery = 'populate=users_permissions_user';
				const referralCodeResponse = await fetch(`${strapiUrl}/api/referral-codes?filters[code][$eq]=${appliedPromo.code}&${populateQuery}`, {
						method: 'GET',
						headers: { 'Authorization': `Bearer ${strapiToken}` },
				});

				if (referralCodeResponse.ok) {
					const referralCodeData = await referralCodeResponse.json();
					
					if (referralCodeData.data && referralCodeData.data.length > 0) {
						const referralOwnerEmail = referralCodeData.data[0]?.users_permissions_user?.email;

						if (referralOwnerEmail) {
							const sweepstakesItem = cartItems.find((item: CartItem) => item.type === 'Sweepstakes');
							
							let bonusEntries = 0;
							// Calculate the bonus entries correctly
							if (sweepstakesItem && sweepstakesItem.entries && appliedPromo.value > 0) {
									const totalEntriesReceived = sweepstakesItem.entries;
									const originalEntries = totalEntriesReceived / (1 + appliedPromo.value / 100);
									bonusEntries = Math.round(originalEntries * (appliedPromo.value / 100));
							}

							// Only create an entry if a bonus was calculated
							if (bonusEntries > 0) {
								await fetch(`${strapiUrl}/api/free-entries`, {
									method: 'POST',
									headers: {
										'Content-Type': 'application/json',
										'Authorization': `Bearer ${strapiToken}`,
									},
									body: JSON.stringify({
										data: {
											email: referralOwnerEmail,
											experience: sweepstakesItem?.name || 'N/A',
											slug: sweepstakesItem?.id || 'N/A',
											source: "Referral Code",
											freeEntries: bonusEntries,
											language: locale
										},
									}),
								});
							}
						}
					}
				}
			} catch (e) {
				console.error('Error processing referral bonus for PayPal order:', e);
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