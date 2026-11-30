import { useQuery } from '@tanstack/react-query';
import { useLocale, type Locale } from '@/components/i18n';
import { apiClient } from '@/lib/api-client';
import type { MovieDetail } from '@/types/movie';
import { movieKeys } from './get-movies';

export const getMovie = async (
  locale: Locale,
  id: string
): Promise<MovieDetail> => {
  const { data } = await apiClient.get<MovieDetail>(
    `/movies/${id}?lang=${locale}`
  );
  return data;
};

export const useMovie = (id: string) => {
  const locale = useLocale();

  return useQuery({
    queryKey: movieKeys.detail(locale, id),
    queryFn: () => getMovie(locale, id),
    enabled: Boolean(id),
  });
};
