import { useQuery } from '@tanstack/react-query';
import { useLocale, type Locale } from '@/components/i18n';
import { apiClient } from '@/lib/api-client';
import type { HealingDetail, HealingSummary } from '@/types/movie';

export const healingKeys = {
  all: ['healings'] as const,
  list: (locale: Locale) => [...healingKeys.all, 'list', locale] as const,
  detail: (locale: Locale, slug: string) =>
    [...healingKeys.all, 'detail', locale, slug] as const,
};

export const getHealings = async (
  locale: Locale
): Promise<HealingSummary[]> => {
  const { data } = await apiClient.get<HealingSummary[]>(
    `/healings?lang=${locale}`
  );
  return data;
};

export const getHealing = async (
  locale: Locale,
  slug: string
): Promise<HealingDetail> => {
  const { data } = await apiClient.get<HealingDetail>(
    `/healings/${slug}?lang=${locale}`
  );
  return data;
};

export const useHealings = () => {
  const locale = useLocale();

  return useQuery({
    queryKey: healingKeys.list(locale),
    queryFn: () => getHealings(locale),
  });
};

export const useHealing = (slug: string) => {
  const locale = useLocale();

  return useQuery({
    queryKey: healingKeys.detail(locale, slug),
    queryFn: () => getHealing(locale, slug),
    enabled: Boolean(slug),
  });
};
