import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  dictionaries,
  type PluralKey,
  type TranslationKey,
} from './dictionaries';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  LocaleContext,
  type Locale,
  type TranslateVars,
} from './locale-context';

const isLocale = (value: string | null): value is Locale =>
  LOCALES.includes(value as Locale);

// Начальное значение берём из ?lang= в URL (если открыта ссылка с языком),
// иначе из <html lang>, выставленного скриптом в index.html.
const getInitialLocale = (): Locale => {
  const fromQuery = new URLSearchParams(window.location.search).get('lang');
  if (isLocale(fromQuery)) {
    return fromQuery;
  }
  const attr = document.documentElement.getAttribute('lang');
  return isLocale(attr) ? attr : DEFAULT_LOCALE;
};

const interpolate = (template: string, vars?: TranslateVars): string =>
  vars
    ? template.replace(/\{(\w+)\}/g, (match, key: string) =>
        key in vars ? String(vars[key]) : match
      )
    : template;

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  const dictionary = dictionaries[locale];

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    document.title = dictionary['meta.title'];
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // localStorage недоступен (приватный режим) — просто игнорируем.
    }
  }, [locale, dictionary]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const toggleLocale = useCallback(
    () => setLocaleState((prev) => (prev === 'en' ? 'ru' : 'en')),
    []
  );

  const t = useCallback(
    (key: TranslationKey, vars?: TranslateVars) =>
      interpolate(dictionary[key] as string, vars),
    [dictionary]
  );

  const tCount = useCallback(
    (key: PluralKey, count: number, vars?: TranslateVars) => {
      const forms = dictionary[key] as { other: string } & Partial<
        Record<Intl.LDMLPluralRule, string>
      >;
      const rule = new Intl.PluralRules(locale).select(count);
      return interpolate(forms[rule] ?? forms.other, { count, ...vars });
    },
    [dictionary, locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale, t, tCount }),
    [locale, setLocale, toggleLocale, t, tCount]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
};
