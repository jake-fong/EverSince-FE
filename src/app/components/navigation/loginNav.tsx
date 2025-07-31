import { LanguageSwitcher } from './languageSwitcher';
import { Locale } from '../../lib/locale';

export default function LoginNav({ currentLocale }: { currentLocale: Locale }) {
  return (
    <nav className="flex justify-between items-center p-4 text-white">
      <div>
        {/* The language switcher is now here */}
        <LanguageSwitcher currentLocale={currentLocale} />
      </div>
    </nav>
  );
}
