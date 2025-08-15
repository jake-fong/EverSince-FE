import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import ResetView from './resetView';

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: Locale }> }) {
	
  const { locale } = await params; // Extract locale from params

  const dictionary = await getDictionary(locale);

  return <ResetView dictionary={dictionary} locale={locale} />;
}
