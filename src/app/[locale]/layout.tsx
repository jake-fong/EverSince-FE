import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleTagManager } from '@next/third-parties/google';
import "@/app/styles/globals.css";
import { Locale } from "../lib/locale";
import { CartProvider } from '../../context/cartContext';
import { AuthProvider } from '../../context/authContext';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const metadata: Record<Locale, Metadata> = {
    [Locale.EN]: {
      title: "EverSince - Home",
      description: "Welcome to EverSince",
    },
    [Locale.ZH_HANT]: {
      title: "EverSince 首頁",
      description: "Welcome to EverSince",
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
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      {/* FIX: Added suppressHydrationWarning to the body tag. */}
      {/* This tells React to ignore attribute changes on this element during hydration, */}
      {/* which is a common fix for issues caused by browser extensions. */}
      <body suppressHydrationWarning={true}>
        <AuthProvider>
          <CartProvider>
            {children}
            <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID!} />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
