import { LanguageSwitcher } from './languageSwitcher';
import { Locale } from '../../../lib/locale';

export default function LoginNav({ locale }: { locale: Locale }) {
  return (
    <nav className="flex justify-between items-center p-4 text-white">
      <div>
        {/* The language switcher is now here */}
        <LanguageSwitcher locale={locale} />
      </div>
    </nav>
  );
}
