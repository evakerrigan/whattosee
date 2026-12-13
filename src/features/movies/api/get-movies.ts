import { useQuery } from '@tanstack/react-query';
import { useLocale, type Locale } from '@/components/i18n';
import { apiClient } from '@/lib/api-client';
import type { MovieCard, MovieMoodFilter } from '@/types/movie';

export type MovieFilters = {
  genre?: string;
  country?: string;
  mood?: MovieMoodFilter;
  healing?: string;
  inHealing?: boolean;
  womensClub?: boolean;
  bestDramas?: boolean;
  notForEveryone?: boolean;
  it?: boolean;
};

// Язык входит в ключ кэша: при переключении данные перезапрашиваются, а не
// показываются на прежнем языке.
export const movieKeys = {
  all: ['movies'] as const,
  list: (locale: Locale, filters: MovieFilters) =>
    [...movieKeys.all, 'list', locale, filters] as const,
  detail: (locale: Locale, id: string) =>
    [...movieKeys.all, 'detail', locale, id] as const,
};

export const getMovies = async (
  locale: Locale,
  filters: MovieFilters = {}
): Promise<MovieCard[]> => {
  const params = new URLSearchParams({ lang: locale });
  if (filters.genre) params.set('genre', filters.genre);
  if (filters.country) params.set('country', filters.country);
  if (filters.mood) params.set('mood', filters.mood);
  if (filters.healing) params.set('healing', filters.healing);
  if (filters.inHealing) params.set('inHealing', 'true');
  if (filters.womensClub) params.set('womensClub', 'true');
  if (filters.bestDramas) params.set('bestDramas', 'true');
  if (filters.notForEveryone) params.set('notForEveryone', 'true');
  if (filters.it) params.set('it', 'true');

  const { data } = await apiClient.get<MovieCard[]>(
    `/movies?${params.toString()}`
  );
  return data;
};

export const useMovies = (filters: MovieFilters = {}) => {
  const locale = useLocale();

  return useQuery({
    queryKey: movieKeys.list(locale, filters),
    queryFn: () => getMovies(locale, filters),
  });
};
