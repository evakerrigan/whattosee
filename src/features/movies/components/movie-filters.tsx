import { useTranslation } from '@/components/i18n';
import type { MovieMoodFilter } from '@/types/movie';
import { useCountries, useGenres } from '../api/get-filters';
import styles from './movie-filters.module.scss';

export type MovieFiltersValue = {
  genre?: string;
  country?: string;
  mood?: MovieMoodFilter;
};

type MovieFiltersProps = {
  value: MovieFiltersValue;
  onChange: (next: MovieFiltersValue) => void;
};

export const MovieFilters = ({ value, onChange }: MovieFiltersProps) => {
  const { t } = useTranslation();
  const { data: genres } = useGenres();
  const { data: countries } = useCountries();
  const hasFilters = Boolean(value.genre || value.country || value.mood);

  return (
    <div className={styles.filters}>
      <select
        className={styles.select}
        value={value.genre ?? ''}
        onChange={(e) =>
          onChange({ ...value, genre: e.target.value || undefined })
        }
      >
        <option value="">{t('movies.filters.allGenres')}</option>
        {genres?.map((genre) => (
          <option key={genre.slug} value={genre.slug}>
            {genre.name} · {genre._count.movies}
          </option>
        ))}
      </select>

      <select
        className={styles.select}
        value={value.country ?? ''}
        onChange={(e) =>
          onChange({ ...value, country: e.target.value || undefined })
        }
      >
        <option value="">{t('movies.filters.allCountries')}</option>
        {countries?.map((country) => (
          <option key={country.slug} value={country.slug}>
            {country.name} · {country._count.movies}
          </option>
        ))}
      </select>

      <select
        className={styles.select}
        value={value.mood ?? ''}
        onChange={(e) =>
          onChange({
            ...value,
            mood: (e.target.value as MovieMoodFilter) || undefined,
          })
        }
      >
        <option value="">{t('movies.filters.allMoods')}</option>
        <option value="uplifting">{t('movies.filters.mood.uplifting')}</option>
        <option value="heavy">{t('movies.filters.mood.heavy')}</option>
      </select>

      {hasFilters && (
        <button
          type="button"
          className={styles.reset}
          onClick={() => onChange({})}
        >
          {t('movies.filters.reset')}
        </button>
      )}
    </div>
  );
};
