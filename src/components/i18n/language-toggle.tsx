import type { TranslationKey } from './dictionaries';
import type { Locale } from './locale-context';
import { useTranslation } from './use-translation';
import styles from './language-toggle.module.scss';

// Названия языков всегда на самом языке — «English» / «Русский».
const LANGUAGE_NAME_KEYS: Record<Locale, TranslationKey> = {
  en: 'language.name.en',
  ru: 'language.name.ru',
};

export const LanguageToggle = () => {
  const { locale, toggleLocale, t } = useTranslation();
  const next: Locale = locale === 'en' ? 'ru' : 'en';
  const label = t('language.switchTo', {
    language: t(LANGUAGE_NAME_KEYS[next]),
  });

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggleLocale}
      aria-label={label}
      title={label}
    >
      {next.toUpperCase()}
    </button>
  );
};
