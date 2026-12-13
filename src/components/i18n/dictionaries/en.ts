import { plural } from './plural-forms';

// Английский — основной язык. Этот словарь задаёт набор ключей: остальные
// языки типизируются как Dictionary и обязаны покрыть его целиком.
// В строках можно использовать плейсхолдеры вида {count}.
export const en = {
  'meta.title': 'what to see — cinema not for everyone',

  'brand.title': 'what to see',
  'brand.tagline': 'cinema not for everyone',

  'nav.catalog': 'All Catalog',
  'nav.healing': 'Remedies',
  'nav.womensClub': 'Women’s Club',
  'nav.bestDramas': 'Best Dramas',

  'theme.switchToLight': 'Switch to light theme',
  'theme.switchToDark': 'Switch to dark theme',
  'theme.light': 'Light theme',
  'theme.dark': 'Dark theme',

  'language.switchTo': 'Switch to {language}',
  'language.name.en': 'English',
  'language.name.ru': 'Русский',

  'common.loading': 'Loading…',

  'home.hero.kicker': 'cinema not for everyone',
  'home.hero.title': 'Special films, personally vetted',
  'home.hero.lead':
    'A non-mainstream, personal selection. No blockbusters — only films that leave a mark and ask to be rewatched.',
  'home.hero.catalog': 'Browse the catalog',
  'home.hero.notForEveryone': 'Cinema not for everyone',
  'home.hero.healing': 'Remedies',
  'home.hero.womensClub': 'Women’s Club',
  'home.hero.bestDramas': 'Best Dramas',
  'home.hero.sciFi': 'Sci-Fi',
  'home.hero.it': 'IT',
  'home.featured.title': 'Cinema not for everyone',
  'home.featured.more': 'see all →',
  'home.healingTeaser.title': 'Cinema as therapy',
  'home.healingTeaser.more': 'all remedies →',

  'movies.title': 'Catalog',
  'movies.subtitle': 'A non-mainstream selection, personally vetted.',
  'movies.error': 'Could not load the films.',
  'movies.empty': 'Nothing found — try resetting the filters.',
  'movies.filters.allGenres': 'All genres',
  'movies.filters.allCountries': 'All countries',
  'movies.filters.allMoods': 'Any mood',
  'movies.filters.mood.uplifting': 'Uplifting',
  'movies.filters.mood.heavy': 'Heavy',
  'movies.filters.reset': 'Reset',

  'movie.notFound': 'Film not found.',
  'movie.back': '← Back to catalog',
  'movie.otherRating': 'Rating',
  'movie.about': 'About the film',
  'movie.review': 'My review',

  'healing.title': 'Remedies',
  'healing.subtitle': 'Cinema as therapy: pick what needs healing.',
  'healing.error': 'Could not load the categories.',
  'healing.notFound': 'Category not found.',
  'healing.backToAll': '← All categories',
  'healing.back': '← Remedies',
  'healing.empty': 'Nothing here yet.',
  'healing.movieCount': plural({
    one: '{count} film',
    other: '{count} films',
  }),

  'womensClub.title': 'Women’s Club',
  'womensClub.subtitle': 'Lots of love and romance',
  'womensClub.error': 'Could not load the films.',
  'womensClub.soon':
    'This section is coming soon — we are preparing the first selections and club meetings.',

  'bestDramas.title': 'Best Dramas',
  'bestDramas.subtitle':
    'Atmospheric Asian dramas that pull you in from the first episode.',
  'bestDramas.error': 'Could not load the dramas.',
  'bestDramas.empty': 'Nothing here yet — first dramas are coming soon.',

  'notForEveryone.title': 'Cinema Not for Everyone',
  'notForEveryone.subtitle':
    'Arthouse, bold, and unconventional films that stay with you.',
  'notForEveryone.error': 'Could not load the films.',
  'notForEveryone.empty': 'Nothing here yet — first films are coming soon.',

  'it.title': 'IT',
  'it.subtitle':
    'Films and series about programmers, startups, hackers, and tech.',
  'it.error': 'Could not load the films.',
  'it.empty': 'Nothing here yet — first films are coming soon.',

  'notFound.subtitle': 'Page not found',
  'notFound.description':
    'Sorry, the page you are looking for does not exist or has been moved.',
  'notFound.back': 'Back to Home',
};
