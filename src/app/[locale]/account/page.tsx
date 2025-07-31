import { notFound } from 'next/navigation';
import { getDictionary } from '../../lib/dictionaries';
import { Locale } from '../../lib/locale';
import AccountClientWrapper from './accountView';

// Define a placeholder interface for user data
interface UserData {
  id: string;
  name: string;
  email: string;
}

// Function to simulate fetching user data (replace with actual API call)
async function getUserData(userId: string): Promise<UserData | null> {
  // In a real app, this would be an API call to your backend
  // e.g., const res = await fetch(`${process.env.API_URL}/users/${userId}`);
  // const data = await res.json();
  // return data;

  // For now, return dummy data
  return {
    id: userId,
    name: "John Doe",
    email: "john.doe@example.com",
  };
}

// Define the PageProps type to explicitly reflect what the error message indicates
// This means params itself is expected to be a Promise that resolves to an object with locale
interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

export default async function AccountPage({ params }: PageProps) {
  // Await the params object itself, as indicated by the error type
  const resolvedParams = await params;
  const { locale } = resolvedParams;

  // Simulate a user ID (in a real app, this would come from an auth session)
  const simulatedUserId = "user123"; // Replace with actual user ID from session/auth

  // Fetch data in parallel on the server
  const [dictionary, userData] = await Promise.all([
    getDictionary(locale),
    getUserData(simulatedUserId), // Fetch user data
  ]);

  // Handle case where user data might not be found (e.g., not logged in)
  if (!userData) {
    // In a real app, you might redirect to login page instead of notFound()
    notFound();
  }

  return (
    <AccountClientWrapper
      dictionary={dictionary}
      userData={userData}
      locale={locale}
    />
  );
}