import { createContext } from 'react';
import type { PluralKey, TranslationKey } from './dictionaries';

export const LOCALES = ['en', 'ru'] as const;

export type Locale = (typeof LOCALES)[number];

/** Основной язык проекта — английский, русский второй. */
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_STORAGE_KEY = 'locale';

export type TranslateVars = Record<string, string | number>;

export type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  /** Перевод по ключу; {плейсхолдеры} подставляются из vars. */
  t: (key: TranslationKey, vars?: TranslateVars) => string;
  /** Перевод со склонением по числу; {count} подставляется автоматически. */
  tCount: (key: PluralKey, count: number, vars?: TranslateVars) => string;
};

export const LocaleContext = createContext<LocaleContextValue | null>(null);
