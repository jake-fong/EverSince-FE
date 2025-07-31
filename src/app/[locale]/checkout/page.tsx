import { getDictionary } from '../../lib/dictionaries';
import { Locale } from '../../lib/locale';

import CheckoutView from './checkoutView';

export default async function CheckoutPage({ params }: { params: Promise<{ locale: Locale }> }) {
	
	const { locale } = await params; // Extract locale from params

  const dictionary = await getDictionary(locale);

  return <CheckoutView dictionary={dictionary} currentLocale={locale} />;
}