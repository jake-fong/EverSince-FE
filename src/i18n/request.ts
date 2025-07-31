import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async ({ locale }) => {
  
  const resolvedLocale = locale || "en";

  if (!["en", "zh-Hant"].includes(resolvedLocale)) {
    throw new Error(`Locale ${resolvedLocale} is not supported`);
  }

  return {
    locale: resolvedLocale,
    messages: (await import(`../dictionaries/${resolvedLocale}.json`)).default,
  };
});