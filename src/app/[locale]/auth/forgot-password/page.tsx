import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import ForgotView from './forgotView';

/**
 * The server component for the forgot password page.
 * @param params The params object containing the locale.
 */
export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: Locale }> }) {
	
  const { locale } = await params; // Extract locale from params

  const dictionary = await getDictionary(locale);

  return <ForgotView dictionary={dictionary} locale={locale} />;
}
