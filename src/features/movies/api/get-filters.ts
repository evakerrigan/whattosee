import { useQuery } from '@tanstack/react-query';
import { useLocale, type Locale } from '@/components/i18n';
import { apiClient } from '@/lib/api-client';
import type { CountryOption, GenreOption } from '@/types/movie';

export const getGenres = async (locale: Locale): Promise<GenreOption[]> => {
  const { data } = await apiClient.get<GenreOption[]>(`/genres?lang=${locale}`);
  return data;
};

export const getCountries = async (
  locale: Locale
): Promise<CountryOption[]> => {
  const { data } = await apiClient.get<CountryOption[]>(
    `/countries?lang=${locale}`
  );
  return data;
};

export const useGenres = () => {
  const locale = useLocale();

  return useQuery({
    queryKey: ['genres', locale],
    queryFn: () => getGenres(locale),
  });
};

export const useCountries = () => {
  const locale = useLocale();

  return useQuery({
    queryKey: ['countries', locale],
    queryFn: () => getCountries(locale),
  });
};
