import { NextResponse, type NextRequest } from 'next/server';

const locales = ['en', 'zh-Hant'];
const defaultLocale = 'en';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    if (pathname.startsWith(`/${defaultLocale}/`) || pathname === `/${defaultLocale}`) {
      const newPath = pathname.replace(`/${defaultLocale}`, '');
      return NextResponse.redirect(new URL(newPath === '' ? '/' : newPath, request.url));
    }
    return;
  }

  request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.rewrite(request.nextUrl);
}

export const config = {
  // FIX: Updated the matcher to ignore all file paths (e.g., .mp4, .jpg, .txt)
  // and other internal Next.js paths.
  matcher: [
    '/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js|.*\\..*).*)'
  ],
};
