import Link from 'next/link';
import { getDictionary } from '../../../../lib/dictionaries';
import { Locale } from '../../../../lib/locale';

export default async function StaticEmailConfirmationPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);
  const pageDict = dictionary.emailConfirmationPage;

  return (
    <div className="container mx-auto px-4 py-8 sm:py-16 min-h-screen flex items-center justify-center">
      <div className="text-center bg-white p-6 sm:p-10 shadow-xl max-w-lg mx-auto">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-14 h-14 sm:w-16 sm:h-16 text-green-500 mb-6 mx-auto">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-xl sm:text-2xl font-normal text-neutral-800 mb-4">{pageDict.successTitle}</h2>
        <p className="text-sm font-medium text-neutral-600 mb-8">{pageDict.successMessage}</p>
        <Link href={`/${locale}/auth/login`} className="block w-full sm:w-auto text-white py-3 px-8 text-sm bg-[#A09167] hover:bg-[#A09167]/90 transition-colors duration-200 cursor-pointer">
          {pageDict.goToLogin}
        </Link>
      </div>
    </div>
  );
}