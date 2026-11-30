import { useTranslation } from '@/components/i18n';
import { MovieGrid, useMovies } from '@/features/movies';
import styles from './womens-club.module.scss';

export const WomensClubRoute = () => {
  const { t } = useTranslation();
  const { data: movies, isLoading, isError } = useMovies({ womensClub: true });

  return (
    <div>
      <header className={styles.head}>
        <h1>{t('womensClub.title')}</h1>
        <p>{t('womensClub.subtitle')}</p>
      </header>

      {isLoading && <p className={styles.status}>{t('common.loading')}</p>}
      {isError && <p className={styles.status}>{t('womensClub.error')}</p>}
      {movies && movies.length > 0 && <MovieGrid movies={movies} />}
      {movies && movies.length === 0 && (
        <p className={styles.status}>{t('womensClub.soon')}</p>
      )}
    </div>
  );
};
