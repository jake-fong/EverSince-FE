import { redirect } from 'next/navigation';
import { getDictionary } from '../../lib/dictionaries';
import { Locale } from '../../lib/locale';
import AccountView from './accountView';
import { cookies } from 'next/headers'; // Import cookies to access auth token

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

// This tells Next.js to always render this page dynamically
export const dynamic = 'force-dynamic';

// This interface should match the data returned by Strapi's /api/users/me
interface UserData {
  id: number;
  username: string;
  email: string;
  confirmed: boolean;
  blocked: boolean;
  createdAt: string;
  updatedAt: string;
  firstName?: string;
  lastName?: string;
  affiliateCode?: string;
}

interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

// Function to fetch the logged-in user's data from Strapi
async function getUserData(token: string | undefined): Promise<UserData | null> {
  if (!token) {
    return null; // If there's no token, the user is not logged in
  }

  const apiUrl = `${strapiUrl}/api/users/me`;
  try {
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Failed to fetch user data, response not OK.");
      console.error("Status:", response.status, response.statusText);
      console.error("Response Body:", errorBody);
      return null;
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("User data fetch error:", error);
    return null;
  }
}

export default async function AccountPage({ params }: PageProps) {
  const { locale } = await params;

  // Get the JWT from cookies on the server side
  const cookieStore = await cookies(); // Await the cookies() function
  const jwt = cookieStore.get('jwt')?.value;

  // Fetch dictionary and user data in parallel
  const [dictionary, userData] = await Promise.all([
    getDictionary(locale),
    getUserData(jwt), // Fetch user data using the token
  ]);

  // If no user data is returned (not logged in), redirect to the login page
  if (!userData) {
    redirect(`/${locale}/login`);
  }

  // Render the client component with the fetched data
  return (
    <AccountView
      dictionary={dictionary}
      userData={userData}
      locale={locale}
    />
  );
}
