import { plural } from './plural-forms';
import type { Dictionary } from './index';

// Тип Dictionary требует все ключи из en.ts — забытый перевод не соберётся.
export const ru: Dictionary = {
  'meta.title': 'что посмотреть — кино не для всех',

  'brand.title': 'что посмотреть',
  'brand.tagline': 'кино не для всех',

  'nav.catalog': 'Каталог',
  'nav.healing': 'Лечебник',
  'nav.womensClub': 'Женский клуб',
  'nav.bestDramas': 'Лучшие дорамы',

  'theme.switchToLight': 'Включить светлую тему',
  'theme.switchToDark': 'Включить тёмную тему',
  'theme.light': 'Светлая тема',
  'theme.dark': 'Тёмная тема',

  'language.switchTo': 'Переключить на {language}',
  'language.name.en': 'English',
  'language.name.ru': 'Русский',

  'common.loading': 'Загрузка…',

  'home.hero.kicker': 'кино не для всех',
  'home.hero.title': 'Особенные фильмы, проверенные лично',
  'home.hero.lead':
    'Непопсовая авторская подборка. Никакого мейнстрима — только то, что оставляет след и просит пересмотра.',
  'home.hero.catalog': 'Смотреть каталог',
  'home.hero.healing': 'Лечебник',
  'home.featured.title': 'Из подборки',
  'home.featured.more': 'весь каталог →',
  'home.healingTeaser.title': 'Кино как терапия',
  'home.healingTeaser.more': 'весь лечебник →',

  'movies.title': 'Каталог',
  'movies.subtitle': 'Непопсовая подборка, проверенная лично.',
  'movies.error': 'Не удалось загрузить фильмы.',
  'movies.empty': 'Ничего не найдено — попробуй сбросить фильтры.',
  'movies.filters.allGenres': 'Все жанры',
  'movies.filters.allCountries': 'Все страны',
  'movies.filters.reset': 'Сбросить',

  'movie.notFound': 'Фильм не найден.',
  'movie.back': '← В каталог',
  'movie.otherRating': 'Рейтинг',
  'movie.about': 'О фильме',
  'movie.review': 'Моя рецензия',

  'healing.title': 'Лечебник',
  'healing.subtitle': 'Кино как терапия: выбери, что нужно вылечить.',
  'healing.error': 'Не удалось загрузить.',
  'healing.notFound': 'Категория не найдена.',
  'healing.backToAll': '← Все категории',
  'healing.back': '← Лечебник',
  'healing.empty': 'Пока пусто.',
  'healing.movieCount': plural({
    one: '{count} фильм',
    few: '{count} фильма',
    many: '{count} фильмов',
    other: '{count} фильма',
  }),

  'womensClub.title': 'Женский клуб',
  'womensClub.subtitle':
    'Обсуждения, совместные просмотры и фильмы, о которых хочется говорить вместе.',
  'womensClub.error': 'Не удалось загрузить фильмы.',
  'womensClub.soon':
    'Раздел скоро появится — готовим первые подборки и встречи клуба.',

  'bestDramas.title': 'Лучшие дорамы',
  'bestDramas.subtitle':
    'Атмосферные дорамы, которые затягивают с первой серии и не отпускают.',
  'bestDramas.error': 'Не удалось загрузить подборку.',
  'bestDramas.empty': 'Пока здесь пусто — скоро добавим первые дорамы.',

  'notFound.subtitle': 'Страница не найдена',
  'notFound.description':
    'Извините, страницы, которую вы ищете, не существует или она была перемещена.',
  'notFound.back': 'На главную',
};
