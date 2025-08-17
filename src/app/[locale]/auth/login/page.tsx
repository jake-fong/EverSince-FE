import { getDictionary } from '../../../../lib/dictionaries';
import { Locale } from '../../../../lib/locale';
import LoginView from './loginView';

export default async function LoginPage({ params }: { params: Promise<{ locale: Locale }> }) {
	
  const { locale } = await params; // Extract locale from params

  const dictionary = await getDictionary(locale);

  return <LoginView dictionary={dictionary} locale={locale} />;
}