import { useContext } from 'react';
import { LocaleContext } from './locale-context';

export const useTranslation = () => {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useTranslation должен использоваться внутри I18nProvider');
  }
  return ctx;
};

/** Только текущий язык — например, чтобы дописать ?lang= в запрос к API. */
export const useLocale = () => useTranslation().locale;
