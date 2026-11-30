import { useTranslation } from '@/components/i18n';
import styles from './womens-club.module.scss';

export const WomensClubRoute = () => {
  const { t } = useTranslation();

  return (
    <div>
      <header className={styles.head}>
        <h1>{t('womensClub.title')}</h1>
        <p>{t('womensClub.subtitle')}</p>
      </header>

      <p className={styles.status}>{t('womensClub.soon')}</p>
    </div>
  );
};
