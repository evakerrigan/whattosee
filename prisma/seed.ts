import 'dotenv/config';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../server/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL не задан (см. .env)');
}
const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
});

// --- Справочники ---------------------------------------------------------

// Локализация: name/title/description — английский (основной язык),
// *Ru — русский.

const genres = [
  { slug: 'drama', name: 'Drama', nameRu: 'Драма' },
  { slug: 'melodrama', name: 'Melodrama', nameRu: 'Мелодрама' },
  { slug: 'comedy', name: 'Comedy', nameRu: 'Комедия' },
  { slug: 'sci-fi', name: 'Sci-Fi', nameRu: 'Фантастика' },
  { slug: 'thriller', name: 'Thriller', nameRu: 'Триллер' },
  { slug: 'arthouse', name: 'Arthouse', nameRu: 'Артхаус' },
  { slug: 'fantasy', name: 'Fantasy', nameRu: 'Фэнтези' },
  { slug: 'history', name: 'Historical', nameRu: 'Историческое' },
  { slug: 'horror', name: 'Horror', nameRu: 'Ужасы' },
];

const countries = [
  { slug: 'sweden', name: 'Sweden', nameRu: 'Швеция' },
  { slug: 'usa', name: 'USA', nameRu: 'США' },
  { slug: 'korea', name: 'South Korea', nameRu: 'Корея' },
  { slug: 'uk', name: 'United Kingdom', nameRu: 'Великобритания' },
  { slug: 'czech', name: 'Czechia', nameRu: 'Чехия' },
];

const healings = [
  {
    slug: 'mother',
    title: 'Heals your relationship with your mother',
    titleRu: 'Лечит отношения с мамой',
    description:
      'Working through the mother figure, old grievances and closeness.',
    descriptionRu: 'Разобраться с материнской фигурой, обидами и близостью.',
  },
  {
    slug: 'family',
    title: 'Heals family relationships',
    titleRu: 'Лечит семейные отношения',
    description:
      'About marriage, drifting apart and what happens behind closed doors.',
    descriptionRu:
      'Про брак, отдаление и то, что происходит за закрытыми дверями.',
  },
  {
    slug: 'betrayal',
    title: 'Helps you survive infidelity',
    titleRu: 'Помогает пережить измену',
    description:
      'When you were betrayed — or did the betraying. Honest, with no comforting lies.',
    descriptionRu: 'Когда предали или предал — честно и без утешительной лжи.',
  },
  {
    slug: 'aftertaste',
    title: 'For a good aftertaste',
    titleRu: 'Для хорошего послевкусия',
    description: 'Simply healing: warm, beautiful, with a long afterglow.',
    descriptionRu: 'Просто лечит: тёплое, красивое, с долгим послевкусием.',
  },
  {
    slug: 'motivation',
    title: 'Motivating',
    titleRu: 'Мотивирующее',
    description:
      'Films that restore inner drive, spark courage, and remind you why it is worth moving forward.',
    descriptionRu:
      'Фильмы, которые возвращают внутреннюю опору, вкус к делу и желание двигаться вперёд.',
  },
  {
    slug: 'womens-motivation',
    title: "Women's motivating",
    titleRu: 'Мотивирующее женское',
    description:
      'Stories of women finding their voice, strength, and path on their own terms.',
    descriptionRu:
      'Истории о женщинах, которые находят свой голос, внутреннюю силу и собственный путь.',
  },
];

// --- Фильмы --------------------------------------------------------------
// review — черновые рецензии на основе твоих заметок, замени на свои.
// imdbRating — приблизительные значения, сверь при случае.

type SeedMovie = {
  title: string;
  titleRu: string;
  originalTitle?: string;
  year?: number;
  imdbRating?: number;
  countrySlug?: string;
  genreSlugs: string[];
  healingSlugs?: string[];
  description: string;
  descriptionRu: string;
  review: string;
  reviewRu: string;
};

const movies: SeedMovie[] = [
  {
    title: 'Autumn Sonata',
    titleRu: 'Осенняя соната',
    originalTitle: 'Höstsonaten',
    year: 1978,
    imdbRating: 8.1,
    countrySlug: 'sweden',
    genreSlugs: ['drama'],
    healingSlugs: ['mother'],
    description:
      'A concert pianist visits her daughter after seven years — and a single night cracks open everything left unsaid between mother and child. Bergman and two Ingrids at their peak.',
    descriptionRu:
      'Пианистка приезжает к дочери спустя семь лет — и одна ночь вскрывает всё невысказанное между матерью и ребёнком. Бергман и две Ингрид на пике.',
    review:
      'Heals your relationship with your mother. Watch it when you need to call things by their real names.',
    reviewRu:
      'Лечит отношения с мамой. Смотреть, когда нужно назвать вещи своими именами.',
  },
  {
    title: 'Scenes from a Marriage',
    titleRu: 'Сцены из супружеской жизни',
    originalTitle: 'Scener ur ett äktenskap',
    year: 1974,
    imdbRating: 8.4,
    countrySlug: 'sweden',
    genreSlugs: ['drama'],
    healingSlugs: ['family'],
    description:
      'The anatomy of one marriage: from a comfortable façade to divorce and whatever is left afterwards. Bergman takes intimacy apart molecule by molecule.',
    descriptionRu:
      'Анатомия одного брака: от благополучного фасада до развода и того, что остаётся после. Бергман разбирает близость на молекулы.',
    review: 'Heals family relationships — it shows them without anaesthetic.',
    reviewRu: 'Лечит семейные отношения — показывает их без анестезии.',
  },
  {
    title: 'Idiocracy',
    titleRu: 'Идиократия',
    originalTitle: 'Idiocracy',
    year: 2006,
    imdbRating: 6.6,
    countrySlug: 'usa',
    genreSlugs: ['comedy', 'sci-fi'],
    description:
      'An average American falls asleep in a military experiment and wakes up 500 years later in a world dumbed down past the limit. Satire that ages frighteningly well.',
    descriptionRu:
      'Средний американец засыпает в военном эксперименте и просыпается через 500 лет — в мире, отупевшем до предела. Сатира, которая стареет пугающе хорошо.',
    review:
      'A comedy that looks less and less like science fiction every year.',
    reviewRu: 'Комедия, которая с годами всё меньше похожа на фантастику.',
  },
  {
    title: 'Alchemy of Souls',
    titleRu: 'Алхимия душ',
    originalTitle: '환혼 (Alchemy of Souls)',
    year: 2022,
    imdbRating: 8.6,
    countrySlug: 'korea',
    genreSlugs: ['melodrama', 'fantasy'],
    description:
      'A mighty soul trapped in the body of a blind servant, a mage without power, and the forbidden magic of soul-shifting. A fairy tale about fate and love.',
    descriptionRu:
      'Могущественная душа в теле слепой служанки, маг без силы и запретная магия перемещения душ. Сказка о судьбе и любви.',
    review: 'The best Korean fairy tale. A melodrama you fall into head first.',
    reviewRu:
      'Лучшая корейская сказка. Мелодрама, в которую проваливаешься с головой.',
  },
  {
    title: 'Oldboy',
    titleRu: 'Олдбой',
    originalTitle: '올드보이 (Oldeuboi)',
    year: 2003,
    imdbRating: 8.3,
    countrySlug: 'korea',
    genreSlugs: ['thriller', 'drama'],
    description:
      'A man is held captive for 15 years with no explanation, then released and given 5 days to find the one responsible. Park Chan-wook on revenge that devours the avenger.',
    descriptionRu:
      'Человека держат в плену 15 лет без объяснений, а потом отпускают и дают 5 дней найти виновного. Пак Чхан-ук о мести, которая пожирает мстящего.',
    review:
      'Korea on revenge. It never lets go, and the ending hits you in the gut.',
    reviewRu: 'Корея о мести. Не отпускает и бьёт под дых финалом.',
  },
  {
    title: 'Orlando',
    titleRu: 'Орландо',
    originalTitle: 'Orlando',
    year: 1992,
    imdbRating: 7.2,
    countrySlug: 'uk',
    genreSlugs: ['drama', 'history'],
    healingSlugs: ['aftertaste'],
    description:
      'A young nobleman ordered by the queen not to grow old lives for 400 years — and one morning wakes up a woman. A free adaptation of Woolf with Tilda Swinton.',
    descriptionRu:
      'Молодой дворянин, которому королева велела не стареть, проживает 400 лет — и однажды просыпается женщиной. Свободная экранизация Вулф с Тильдой Суинтон.',
    review: 'Simply healing. A good aftertaste you keep coming back to.',
    reviewRu: 'Просто лечит. Хорошее послевкусие, к которому возвращаешься.',
  },
  {
    title: 'Closer',
    titleRu: 'Близость',
    originalTitle: 'Closer',
    year: 2004,
    imdbRating: 7.2,
    countrySlug: 'usa',
    genreSlugs: ['drama', 'melodrama'],
    healingSlugs: ['betrayal'],
    description:
      'Four people in London meet, pair off and betray each other in circles. Conversations about infidelity turned inside out to the most honest and cruel truth.',
    descriptionRu:
      'Четверо в Лондоне встречаются, сходятся и предают друг друга по кругу. Разговоры об измене, вывернутые до самой честной и жестокой правды.',
    review:
      'A film about infidelity. Watch it when you are ready for uncomfortable honesty.',
    reviewRu: 'Фильм об изменах. Смотреть, когда готова к неудобной честности.',
  },
  {
    title: 'The Lobster',
    titleRu: 'Лобстер',
    originalTitle: 'The Lobster',
    year: 2015,
    imdbRating: 7.1,
    countrySlug: 'uk',
    genreSlugs: ['arthouse', 'sci-fi', 'drama'],
    description:
      'In a world where single people get 45 days to find a partner or be turned into an animal, the hero picks what he will become. Lanthimos, absurdity and cold tenderness.',
    descriptionRu:
      'В мире, где одиноким даётся 45 дней найти пару или превратиться в животное, герой выбирает, кем станет. Лантимос, абсурд и холодная нежность.',
    review: 'Not for everyone. Arthouse that is either yours or it is not.',
    reviewRu: 'Фильм не для всех. Артхаус, который либо твой, либо нет.',
  },
  {
    title: 'Little Otik',
    titleRu: 'Полено',
    originalTitle: 'Otesánek',
    year: 2000,
    imdbRating: 7.1,
    countrySlug: 'czech',
    genreSlugs: ['arthouse', 'horror', 'fantasy'],
    description:
      'A childless couple "adopts" a tree stump shaped like a baby — and it comes alive with an insatiable appetite. Švankmajer turns a Czech folk tale into anxious grotesque.',
    descriptionRu:
      'Бездетная пара «усыновляет» корягу в форме младенца — и она оживает с ненасытным аппетитом. Шванкмайер превращает чешскую сказку в тревожный гротеск.',
    review: 'Not for everyone. Arthouse for lovers of Czech surrealism.',
    reviewRu: 'Фильм не для всех. Артхаус на любителя чешского сюрреализма.',
  },
];

// --- Заливка -------------------------------------------------------------

async function main() {
  for (const g of genres) {
    await prisma.genre.upsert({
      where: { slug: g.slug },
      update: g,
      create: g,
    });
  }
  for (const c of countries) {
    await prisma.country.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }
  for (const h of healings) {
    await prisma.healing.upsert({
      where: { slug: h.slug },
      update: h,
      create: h,
    });
  }

  // Стартовые фильмы добавляем только в пустую БД, чтобы повторный запуск
  // db:seed (например, ради новых категорий) не удалял фильмы из админки.
  const existingMoviesCount = await prisma.movie.count();
  if (existingMoviesCount === 0) {
    for (const m of movies) {
      await prisma.movie.create({
        data: {
          title: m.title,
          titleRu: m.titleRu,
          originalTitle: m.originalTitle,
          year: m.year,
          imdbRating: m.imdbRating,
          otherRatingSource: 'Kinopoisk',
          description: m.description,
          descriptionRu: m.descriptionRu,
          review: m.review,
          reviewRu: m.reviewRu,
          ...(m.countrySlug
            ? { country: { connect: { slug: m.countrySlug } } }
            : {}),
          genres: { connect: m.genreSlugs.map((slug) => ({ slug })) },
          ...(m.healingSlugs?.length
            ? {
                healings: { connect: m.healingSlugs.map((slug) => ({ slug })) },
              }
            : {}),
        },
      });
    }
  }

  const counts = {
    movies: await prisma.movie.count(),
    genres: await prisma.genre.count(),
    countries: await prisma.country.count(),
    healings: await prisma.healing.count(),
  };
  console.log('Seed завершён:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
