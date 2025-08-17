import 'server-only';
import type { Locale } from './locale';

// Import the English dictionary to use as the source of truth for the type
import en from '@/dictionaries/en.json';

// Automatically create the Dictionary type from the en.json file
export type Dictionary = typeof en;

const dictionaries = {
  en: () => import('@/dictionaries/en.json').then((module) => module.default),
  'zh-Hant': () => import('@/dictionaries/zh-Hant.json').then((module) => module.default),
};

export const getDictionary = async (locale: Locale): Promise<Dictionary> => {
  return locale === 'zh-Hant' ? dictionaries['zh-Hant']() : dictionaries.en();
};