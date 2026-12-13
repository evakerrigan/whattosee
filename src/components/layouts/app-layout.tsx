import { Link, Outlet, useLocation } from 'react-router-dom';
import { LanguageToggle, useTranslation } from '@/components/i18n';
import { ThemeToggle } from '@/components/theme';
import styles from './app-layout.module.scss';

const TOPIC_LINKS = [
  { to: '/not-for-everyone', labelKey: 'home.hero.notForEveryone' },
  { to: '/healing', labelKey: 'home.hero.healing' },
  { to: '/womens-club', labelKey: 'home.hero.womensClub' },
  { to: '/best-dramas', labelKey: 'home.hero.bestDramas' },
  { to: '/movies?genre=sci-fi', labelKey: 'home.hero.sciFi' },
  { to: '/it', labelKey: 'home.hero.it' },
] as const;

export const AppLayout = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isSciFi =
    location.pathname === '/movies' && searchParams.get('genre') === 'sci-fi';
  const isCatalogActive =
    (location.pathname === '/movies' && !isSciFi) ||
    location.pathname.startsWith('/movies/');

  const isTopicActive = (to: string) => {
    if (to === '/movies?genre=sci-fi') {
      return isSciFi;
    }
    if (to === '/healing') {
      return (
        location.pathname === '/healing' ||
        location.pathname.startsWith('/healing/')
      );
    }
    return location.pathname === to;
  };

  return (
    <div className={styles.appLayout}>
      <header className={styles.header}>
        <div className={styles.header__inner}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brand__title}>{t('brand.title')}</span>
            <span className={styles.brand__tagline}>{t('brand.tagline')}</span>
          </Link>

          <div className={styles.actions}>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <nav className={styles.topicsBar} aria-label={t('nav.catalog')}>
          <div className={styles.topicsBar__inner}>
            {TOPIC_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={
                  isTopicActive(item.to)
                    ? `${styles.topicLink} ${styles.topicLinkActive}`
                    : styles.topicLink
                }
              >
                {t(item.labelKey)}
              </Link>
            ))}

            <Link
              to="/movies"
              className={`${styles.topicLink} ${styles.topicLinkCatalog}${
                isCatalogActive ? ` ${styles.topicLinkActive}` : ''
              }`}
            >
              {t('nav.catalog')}
            </Link>
          </div>
        </nav>
      </header>

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
};
