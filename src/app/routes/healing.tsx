import { useTranslation } from '@/components/i18n';
import { HealingCard, useHealings } from '@/features/healing';
import { MovieGrid, useMovies } from '@/features/movies';
import styles from './healing.module.scss';

export const HealingRoute = () => {
  const { t } = useTranslation();
  const { data: healings, isLoading, isError } = useHealings();
  const {
    data: movies,
    isLoading: moviesLoading,
    isError: moviesError,
  } = useMovies({ inHealing: true });

  return (
    <div>
      <header className={styles.head}>
        <h1>{t('healing.title')}</h1>
        <p>{t('healing.subtitle')}</p>
      </header>

      {isLoading && <p className={styles.status}>{t('common.loading')}</p>}
      {isError && <p className={styles.status}>{t('healing.error')}</p>}
      {healings && (
        <div className={styles.grid}>
          {healings.map((healing) => (
            <HealingCard key={healing.slug} healing={healing} />
          ))}
        </div>
      )}

      <section className={styles.moviesSection}>
        {moviesLoading && (
          <p className={styles.status}>{t('common.loading')}</p>
        )}
        {moviesError && <p className={styles.status}>{t('movies.error')}</p>}
        {movies && movies.length > 0 && <MovieGrid movies={movies} />}
      </section>
    </div>
  );
};
