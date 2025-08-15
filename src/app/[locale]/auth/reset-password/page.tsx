import { Suspense } from 'react';
import { getDictionary } from '@/app/lib/dictionaries';
import { Locale } from '@/app/lib/locale';
import ResetPasswordView from './resetView';

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: Locale }> }) {
	
  const { locale } = await params; // Extract locale from params

  const dictionary = await getDictionary(locale);

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPasswordView dictionary={dictionary} locale={locale} />
    </Suspense>
  );
}
