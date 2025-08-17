import { getDictionary } from '../../../../../lib/dictionaries';
import { Locale } from '../../../../../lib/locale';
import RegisterSuccessView from './successView';

export default async function RegisterSuccessPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;

  const dictionary = await getDictionary(locale);

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen flex flex-col items-center justify-center">
      <RegisterSuccessView dictionary={dictionary.register_success} />
    </div>
  );
}