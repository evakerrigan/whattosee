import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client.js';

// Контент в БД двуязычный: базовое поле — английский (основной язык),
// *Ru — русский. Клиент просит язык через ?lang=, а API отдаёт уже плоскую
// форму (title/name/description) — фронту не нужно знать про суффиксы.

export type Locale = 'en' | 'ru';

// Неизвестное значение молча превращаем в 'en', чтобы кривой ?lang= не ронял
// запрос в 400 — язык не то, ради чего стоит отдавать ошибку.
const localeSchema = z.enum(['en', 'ru']).catch('en');

export const parseLocale = (query: unknown): Locale =>
  localeSchema.parse(
    typeof query === 'object' && query !== null
      ? (query as Record<string, unknown>).lang
      : undefined
  );

/** Значение на нужном языке; при пустом русском откатываемся к английскому. */
const pick = <T extends string | null>(en: T, ru: T, locale: Locale): T =>
  locale === 'ru' ? ((ru || en) as T) : en;

/** Справочник (жанр, страна): { slug, name, nameRu } → { slug, name }. */
export const namedSelect = { slug: true, name: true, nameRu: true } as const;

export const localizeNamed = <T extends { name: string; nameRu: string }>(
  row: T,
  locale: Locale
): Omit<T, 'nameRu'> => {
  const { nameRu, ...rest } = row;
  return { ...rest, name: pick(row.name, nameRu, locale) };
};

/** Поля карточки фильма в списках (без тяжёлых description/review). */
export const movieCardSelect = {
  id: true,
  title: true,
  titleRu: true,
  originalTitle: true,
  year: true,
  posterUrl: true,
  mood: true,
  imdbRating: true,
  otherRating: true,
  otherRatingSource: true,
  country: { select: namedSelect },
  genres: { select: namedSelect },
} as const;

type MovieCardRow = Prisma.MovieGetPayload<{ select: typeof movieCardSelect }>;

export const localizeMovieCard = (movie: MovieCardRow, locale: Locale) => {
  const { titleRu, country, genres, ...rest } = movie;
  return {
    ...rest,
    title: pick(movie.title, titleRu, locale),
    country: country ? localizeNamed(country, locale) : null,
    genres: genres.map((genre) => localizeNamed(genre, locale)),
  };
};

export { pick as pickLocale };
