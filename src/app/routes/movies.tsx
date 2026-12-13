import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@/components/i18n';
import {
  MovieFilters,
  MovieGrid,
  useMovies,
  type MovieFiltersValue,
} from '@/features/movies';
import type { MovieMoodFilter } from '@/types/movie';
import styles from './movies.module.scss';

const parseMood = (raw: string | null): MovieMoodFilter | undefined =>
  raw === 'uplifting' || raw === 'heavy' ? raw : undefined;

export const MoviesRoute = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const genre = searchParams.get('genre') ?? undefined;
  const country = searchParams.get('country') ?? undefined;
  const mood = parseMood(searchParams.get('mood'));

  const {
    data: movies,
    isLoading,
    isError,
  } = useMovies({ genre, country, mood });

  const handleChange = (next: MovieFiltersValue) => {
    const params: Record<string, string> = {};
    if (next.genre) params.genre = next.genre;
    if (next.country) params.country = next.country;
    if (next.mood) params.mood = next.mood;
    setSearchParams(params);
  };

  return (
    <div>
      <header className={styles.head}>
        <h1>{t('movies.title')}</h1>
        <p>{t('movies.subtitle')}</p>
      </header>

      <MovieFilters value={{ genre, country, mood }} onChange={handleChange} />

      {isLoading && <p className={styles.status}>{t('common.loading')}</p>}
      {isError && <p className={styles.status}>{t('movies.error')}</p>}
      {movies && movies.length === 0 && (
        <p className={styles.status}>{t('movies.empty')}</p>
      )}
      {movies && movies.length > 0 && <MovieGrid movies={movies} />}
    </div>
  );
};
