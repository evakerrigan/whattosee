import { useTranslation } from '@/components/i18n';
import { MovieGrid, useMovies } from '@/features/movies';
import styles from './womens-club.module.scss';

export const BestDramasRoute = () => {
  const { t } = useTranslation();
  const { data: movies, isLoading, isError } = useMovies({ bestDramas: true });

  return (
    <div>
      <header className={styles.head}>
        <h1>{t('bestDramas.title')}</h1>
        <p>{t('bestDramas.subtitle')}</p>
      </header>

      {isLoading && <p className={styles.status}>{t('common.loading')}</p>}
      {isError && <p className={styles.status}>{t('bestDramas.error')}</p>}
      {movies && movies.length > 0 && <MovieGrid movies={movies} />}
      {movies && movies.length === 0 && (
        <p className={styles.status}>{t('bestDramas.empty')}</p>
      )}
    </div>
  );
};
