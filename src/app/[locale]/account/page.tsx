import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getDictionary } from '../../lib/dictionaries';
import { Locale } from '../../lib/locale';
import AccountView from './accountView';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

export const dynamic = 'force-dynamic';

// --- TYPE DEFINITIONS ---
export interface OrderExperience {
  id: string;
  name: string;
  description: string;
  price: number;
  type: string;
  experienceDocumentId: string;
}

export interface Order {
  id: number;
  orderId: string;
  transactionId: string;
  amount: number;
  experiences: OrderExperience[];
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  createdAt: string;
}

export interface UserData {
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

// --- DATA FETCHING FUNCTIONS ---
async function getUserData(token: string | undefined): Promise<UserData | null> {
    if (!token) return null;
    const apiUrl = `${strapiUrl}/api/users/me`;
    try {
        const response = await fetch(apiUrl, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error("User data fetch error:", error);
        return null;
    }
}

async function getUserOrders(email: string, token: string | undefined): Promise<Order[]> {
    if (!token || !email) return [];
    
    const url = new URL(`${strapiUrl}/api/orders`);
    url.searchParams.append('filters[customerEmail][$eq]', email);
    url.searchParams.append('sort', 'createdAt:desc');
    url.searchParams.append('pagination[limit]', '-1'); 

    try {
        const response = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
        if (!response.ok) return [];
        const data = await response.json();
        
        // --- FIX IS HERE ---
        // The data array from Strapi v5 already matches our Order[] type.
        // No need to map and reconstruct the objects.
        return data.data;

    } catch (error) {
        console.error("Error fetching user orders:", error);
        return [];
    }
}

// --- PAGE COMPONENT ---
export default async function AccountPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const cookieStore = await cookies();
  const jwt = cookieStore.get('jwt')?.value;

  const [dictionary, userData] = await Promise.all([
    getDictionary(locale),
    getUserData(jwt),
  ]);

  if (!userData) {
    redirect(`/${locale}/login`);
  }
  
  const orders = await getUserOrders(userData.email, jwt);

  return (
    <AccountView
      dictionary={dictionary}
      userData={userData}
      orders={orders}
      locale={locale}
    />
  );
}