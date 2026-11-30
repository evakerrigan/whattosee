import { useTranslation } from '@/components/i18n';
import { Button } from '@/components/ui/button';
import styles from './not-found.module.scss';

export const NotFoundRoute = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.notFound}>
      <div className={styles.notFound__container}>
        <h1 className={styles.notFound__title}>404</h1>
        <h2 className={styles.notFound__subtitle}>{t('notFound.subtitle')}</h2>
        <p className={styles.notFound__description}>
          {t('notFound.description')}
        </p>

        <Button as="a" href="/" className={styles.notFound__link}>
          {t('notFound.back')}
        </Button>
      </div>
    </div>
  );
};
