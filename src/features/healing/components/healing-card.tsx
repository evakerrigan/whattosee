import { Link } from 'react-router-dom';
import { useTranslation } from '@/components/i18n';
import type { HealingSummary } from '@/types/movie';
import styles from './healing-card.module.scss';

type HealingCardProps = {
  healing: HealingSummary;
};

export const HealingCard = ({ healing }: HealingCardProps) => {
  const { tCount } = useTranslation();
  const count = healing._count.movies;

  return (
    <Link to={`/healing/${healing.slug}`} className={styles.card}>
      <h3 className={styles.title}>{healing.title}</h3>
      {healing.description && (
        <p className={styles.description}>{healing.description}</p>
      )}
      <span className={styles.count}>
        {tCount('healing.movieCount', count)}
      </span>
    </Link>
  );
};
