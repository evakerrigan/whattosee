import { Link, NavLink, Outlet } from 'react-router-dom';
import { LanguageToggle, useTranslation } from '@/components/i18n';
import { ThemeToggle } from '@/components/theme';
import styles from './app-layout.module.scss';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;

export const AppLayout = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.appLayout}>
      <header className={styles.header}>
        <div className={styles.header__inner}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brand__title}>{t('brand.title')}</span>
            <span className={styles.brand__tagline}>{t('brand.tagline')}</span>
          </Link>

          <nav className={styles.nav}>
            <NavLink to="/movies" className={navLinkClass}>
              {t('nav.catalog')}
            </NavLink>
            <NavLink to="/healing" className={navLinkClass}>
              {t('nav.healing')}
            </NavLink>
            <NavLink to="/womens-club" className={navLinkClass}>
              {t('nav.womensClub')}
            </NavLink>
            <NavLink to="/best-dramas" className={navLinkClass}>
              {t('nav.bestDramas')}
            </NavLink>
          </nav>

          <div className={styles.actions}>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
};
