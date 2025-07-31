import { getDictionary } from '../../lib/dictionaries';
import { Locale } from '../../lib/locale';
import RegisterView from './registerView'; // Import the new client view

export default async function RegisterPage({ params }: { params: { locale: Locale } }) {
  const resolvedParams = await params;
  const { locale } = resolvedParams;

  // Fetch the dictionary for the registration page on the server
  const dictionary = await getDictionary(locale);

  // Render the client component and pass both the dictionary and the current locale
  return <RegisterView dictionary={dictionary} currentLocale={locale} />;
}