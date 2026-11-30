import { Link } from 'react-router-dom';
import { useTranslation } from '@/components/i18n';
import { MovieGrid, useMovies } from '@/features/movies';
import { HealingCard, useHealings } from '@/features/healing';
import styles from './home.module.scss';

export const HomeRoute = () => {
  const { t } = useTranslation();
  const { data: movies } = useMovies({});
  const { data: healings } = useHealings();

  const featured = movies?.slice(0, 6);
  const healingTeaser = healings?.slice(0, 3);

  return (
    <div>
      <section className={styles.hero}>
        <p className={styles.hero__kicker}>{t('home.hero.kicker')}</p>
        <h1 className={styles.hero__title}>{t('home.hero.title')}</h1>
        <p className={styles.hero__lead}>{t('home.hero.lead')}</p>
        <div className={styles.hero__actions}>
          <Link to="/movies" className={`${styles.btn} ${styles.btnPrimary}`}>
            {t('home.hero.catalog')}
          </Link>
          <Link to="/healing" className={`${styles.btn} ${styles.btnGhost}`}>
            {t('home.hero.healing')}
          </Link>
        </div>
      </section>

      {featured && featured.length > 0 && (
        <section className={styles.section}>
          <div className={styles.section__head}>
            <h2>{t('home.featured.title')}</h2>
            <Link to="/movies" className={styles.more}>
              {t('home.featured.more')}
            </Link>
          </div>
          <MovieGrid movies={featured} />
        </section>
      )}

      {healingTeaser && healingTeaser.length > 0 && (
        <section className={styles.section}>
          <div className={styles.section__head}>
            <h2>{t('home.healingTeaser.title')}</h2>
            <Link to="/healing" className={styles.more}>
              {t('home.healingTeaser.more')}
            </Link>
          </div>
          <div className={styles.healingGrid}>
            {healingTeaser.map((healing) => (
              <HealingCard key={healing.slug} healing={healing} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
