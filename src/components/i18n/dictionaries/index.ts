import type { Locale } from '../locale-context';
import type { PluralForms } from './plural-forms';
import { en } from './en';
import { ru } from './ru';

export type Dictionary = typeof en;

/** Ключи обычных строк — для t(). */
export type TranslationKey = {
  [K in keyof Dictionary]: Dictionary[K] extends string ? K : never;
}[keyof Dictionary];

/** Ключи со склонением по числу — для tCount(). */
export type PluralKey = {
  [K in keyof Dictionary]: Dictionary[K] extends PluralForms ? K : never;
}[keyof Dictionary];

export const dictionaries: Record<Locale, Dictionary> = { en, ru };

export type { PluralForms };
