import { getDictionary } from '@/lib/dictionaries';
import { Locale } from '@/lib/locale';
import AboutUs from './aboutView';
import { BlocksContent } from '@strapi/blocks-react-renderer';

const strapiUrl = process.env.NEXT_PUBLIC_API_URL;

export default async function AboutPage({
  params,
}: {
  params: Record<string, string>; // ✅ ESLint-safe type
}) {
  const locale: Locale = params.locale as Locale;

  const [dictionary, aboutData] = await Promise.all([
    getDictionary(locale),
    (async (): Promise<{
      id: number;
      title: string;
      metaTitle: string;
      metaDescription: string;
      bodyText: BlocksContent;
      coverBanner: { url: string; alternativeText: string };
    }> => {
      try {
        const res = await fetch(
          `${strapiUrl}/api/about-us?populate=coverBanner&locale=${locale}`,
          { next: { revalidate: 60 } }
        );
        const json = await res.json();
        const entry = json?.data;

        return {
          id: entry?.id ?? 0,
          title: entry?.title ?? '',
          metaTitle: entry?.metaTitle ?? '',
          metaDescription: entry?.metaDescription ?? '',
          bodyText: Array.isArray(entry?.bodyText)
            ? (entry.bodyText as BlocksContent)
            : [],
          coverBanner: {
            url: entry?.coverBanner?.url ?? '',
            alternativeText: entry?.coverBanner?.alternativeText ?? '',
          },
        };
      } catch {
        return {
          id: 0,
          title: '',
          metaTitle: '',
          metaDescription: '',
          bodyText: [],
          coverBanner: { url: '', alternativeText: '' },
        };
      }
    })(),
  ]);

  return <AboutUs dictionary={dictionary} aboutData={aboutData} locale={locale} />;
}
