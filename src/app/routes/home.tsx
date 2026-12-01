import { Link } from 'react-router-dom';
import { useTranslation } from '@/components/i18n';
import { MovieGrid, useMovies } from '@/features/movies';
import { HealingCard, useHealings } from '@/features/healing';
import styles from './home.module.scss';

export const HomeRoute = () => {
  const { t } = useTranslation();
  const { data: movies } = useMovies({ notForEveryone: true });
  const { data: healings } = useHealings();

  const featured = movies;
  const healingTeaser = healings;

  return (
    <div>
      <section className={styles.hero}>
        <p className={styles.hero__kicker}>{t('home.hero.kicker')}</p>
        <h1 className={styles.hero__title}>{t('home.hero.title')}</h1>
        <p className={styles.hero__lead}>{t('home.hero.lead')}</p>
        <div className={styles.hero__actions}>
          <Link
            to="/not-for-everyone"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            {t('home.hero.notForEveryone')}
          </Link>
          <Link to="/healing" className={`${styles.btn} ${styles.btnGhost}`}>
            {t('home.hero.healing')}
          </Link>
          <Link
            to="/womens-club"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            {t('home.hero.womensClub')}
          </Link>
          <Link
            to="/best-dramas"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            {t('home.hero.bestDramas')}
          </Link>
          <Link
            to="/movies?genre=sci-fi"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            {t('home.hero.sciFi')}
          </Link>
          <Link to="/it" className={`${styles.btn} ${styles.btnGhost}`}>
            {t('home.hero.it')}
          </Link>
        </div>
      </section>

      {featured && featured.length > 0 && (
        <section className={styles.section}>
          <div className={styles.section__head}>
            <h2>{t('home.featured.title')}</h2>
            <Link to="/not-for-everyone" className={styles.more}>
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
