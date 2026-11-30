import { Link, useParams } from 'react-router-dom';
import { useTranslation } from '@/components/i18n';
import { useHealing } from '@/features/healing';
import { MovieGrid } from '@/features/movies';
import styles from './healing-detail.module.scss';

export const HealingDetailRoute = () => {
  const { t } = useTranslation();
  const { slug = '' } = useParams();
  const { data: healing, isLoading, isError } = useHealing(slug);

  if (isLoading) {
    return <p className={styles.status}>{t('common.loading')}</p>;
  }

  if (isError || !healing) {
    return (
      <div className={styles.status}>
        <p>{t('healing.notFound')}</p>
        <Link to="/healing" className={styles.back}>
          {t('healing.backToAll')}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/healing" className={styles.back}>
        {t('healing.back')}
      </Link>

      <header className={styles.head}>
        <h1>{healing.title}</h1>
        {healing.description && <p>{healing.description}</p>}
      </header>

      {healing.movies.length > 0 ? (
        <MovieGrid movies={healing.movies} />
      ) : (
        <p className={styles.status}>{t('healing.empty')}</p>
      )}
    </div>
  );
};
