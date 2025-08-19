import type { Metadata } from "next";
import { GoogleTagManager } from '@next/third-parties/google';
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import "@/app/styles/globals.css";
import { Locale } from "../../lib/locale";
import { CartProvider } from '../../context/cartContext';
import { AuthProvider } from '../../context/authContext';
import { roboto, nunito_sans } from "@/app/styles/fonts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const metadata: Record<Locale, Metadata> = {
    [Locale.EN]: {
      title: "EverSince | Home",
      description: "Welcome to EverSince",
    },
    [Locale.ZH_HANT]: {
      title: "EverSince | 首頁",
      description: "歡迎來到 EverSince",
    }
  };
  return { ...metadata[locale], metadataBase: new URL(siteUrl) };
}

export function generateStaticParams() {
  return [{ locale: Locale.EN }, { locale: Locale.ZH_HANT }];
}

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: Locale }>;
}

export default async function RootLayout({
  children,
  params,
}: RootLayoutProps) {
  const { locale } = await params;

  return (
    <html lang={locale} className={`${roboto.variable} ${nunito_sans.variable} antialiased`}>
      <body suppressHydrationWarning={true}>
        <AuthProvider>
          <CartProvider>
            {children}
            <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID!} />
            <Analytics />
            <SpeedInsights />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
