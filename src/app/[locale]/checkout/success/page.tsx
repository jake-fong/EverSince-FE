// app/[locale]/checkout/success/page.tsx

import { Suspense } from 'react';
import { getDictionary } from '../../../lib/dictionaries';
import { Locale } from '../../../lib/locale';
import OrderConfirmationClient from './successView'; // The new client component

export default async function OrderConfirmationPage({
  params: { locale },
}: {
  params: { locale: Locale };
}) {
  const dictionary = await getDictionary(locale);

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen flex flex-col items-center justify-center">
      <Suspense fallback={<div className="text-center p-8">{dictionary.checkout_success.loading_text}</div>}>
        <OrderConfirmationClient dictionary={dictionary.checkout_success} locale={locale} />
      </Suspense>
    </div>
  );
}