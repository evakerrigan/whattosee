import { plural } from './plural-forms';
import type { Dictionary } from './index';

// Тип Dictionary требует все ключи из en.ts — забытый перевод не соберётся.
export const ru: Dictionary = {
  'meta.title': 'что посмотреть — кино не для всех',

  'brand.title': 'что посмотреть',
  'brand.tagline': 'кино не для всех',

  'nav.catalog': 'Весь каталог',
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
  'home.hero.notForEveryone': 'Кино не для всех',
  'home.hero.healing': 'Лечебник',
  'home.hero.womensClub': 'Женский клуб',
  'home.hero.bestDramas': 'Лучшие дорамы',
  'home.hero.sciFi': 'Фантастика',
  'home.hero.it': 'IT',
  'home.featured.title': 'Кино не для всех',
  'home.featured.more': 'весь раздел →',
  'home.healingTeaser.title': 'Кино как терапия',
  'home.healingTeaser.more': 'весь лечебник →',

  'movies.title': 'Каталог',
  'movies.subtitle': 'Непопсовая подборка, проверенная лично.',
  'movies.error': 'Не удалось загрузить фильмы.',
  'movies.empty': 'Ничего не найдено — попробуй сбросить фильтры.',
  'movies.filters.allGenres': 'Все жанры',
  'movies.filters.allCountries': 'Все страны',
  'movies.filters.allMoods': 'Любое настроение',
  'movies.filters.mood.uplifting': 'Светлое',
  'movies.filters.mood.heavy': 'Тяжёлое',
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
  'womensClub.subtitle': 'Много любви и романтики',
  'womensClub.error': 'Не удалось загрузить фильмы.',
  'womensClub.soon':
    'Раздел скоро появится — готовим первые подборки и встречи клуба.',

  'bestDramas.title': 'Лучшие дорамы',
  'bestDramas.subtitle':
    'Атмосферные дорамы, которые затягивают с первой серии и не отпускают.',
  'bestDramas.error': 'Не удалось загрузить подборку.',
  'bestDramas.empty': 'Пока здесь пусто — скоро добавим первые дорамы.',

  'notForEveryone.title': 'Кино не для всех',
  'notForEveryone.subtitle':
    'Артхаус, смелые и нестандартные фильмы, которые остаются с вами надолго.',
  'notForEveryone.error': 'Не удалось загрузить подборку.',
  'notForEveryone.empty': 'Пока здесь пусто — скоро добавим первые фильмы.',

  'it.title': 'IT',
  'it.subtitle':
    'Фильмы и сериалы про программистов, стартапы, хакеров и технологии.',
  'it.error': 'Не удалось загрузить подборку.',
  'it.empty': 'Пока здесь пусто — скоро добавим первые фильмы.',

  'notFound.subtitle': 'Страница не найдена',
  'notFound.description':
    'Извините, страницы, которую вы ищете, не существует или она была перемещена.',
  'notFound.back': 'На главную',
};
