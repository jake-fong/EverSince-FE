'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Locale } from '../../lib/locale';

interface LanguageSwitcherProps {
  currentLocale: Locale;
}

const localeNames: Record<Locale, string> = {
  [Locale.EN]: 'EN',
  [Locale.ZH_HANT]: '繁體',
};

const defaultLocale = 'en';

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const pathname = usePathname();

  const getSwitcherLink = (targetLocale: Locale) => {
    if (!pathname) return '/';

    const segments = pathname.split('/');
    // For default locale, the path doesn't have a lang segment, so it's at index 1
    // For other locales, it's at index 1
    const currentPathWithoutLocale = currentLocale === defaultLocale 
      ? pathname
      : `/${segments.slice(2).join('/')}`;

    // If the target is the default locale, don't add a prefix
    if (targetLocale === defaultLocale) {
      return currentPathWithoutLocale;
    }

    // Otherwise, add the locale prefix
    return `/${targetLocale}${currentPathWithoutLocale}`;
  };

  return (
    <div className="flex items-center text-sm divide-x divide-neutral-500">
      {Object.values(Locale).map((locale) => (
        <Link
          key={locale}
          href={getSwitcherLink(locale)}
          // Add padding for spacing around the divider and make the active link bold.
          className={`px-1 ${currentLocale === locale ? 'text-white' : 'text-neutral-300 hover:text-white'}`}
        >
          {localeNames[locale]}
        </Link>
      ))}
    </div>
  );
}