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
      // Explicitly get the search parameters from the request URL
      const searchParams = request.nextUrl.search;
      // Manually construct the full new URL with the preserved search parameters
      const redirectPath = `${newPath === '' ? '/' : newPath}${searchParams}`;
      return NextResponse.redirect(new URL(redirectPath, request.url));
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
