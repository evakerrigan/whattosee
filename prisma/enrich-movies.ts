import 'dotenv/config';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../server/generated/prisma/client.js';
import { fetchMovieMetadata } from '../server/lib/movie-metadata.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL не задан (см. .env)');
}

const tmdbApiKey = process.env.TMDB_API_KEY?.trim();
if (!tmdbApiKey) {
  throw new Error(
    'TMDB_API_KEY не задан в .env. Получи ключ на https://www.themoviedb.org/settings/api'
  );
}

const omdbApiKey = process.env.OMDB_API_KEY?.trim() || undefined;
const force = process.argv.includes('--force');

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
});

async function main() {
  const movies = await prisma.movie.findMany({
    include: { genres: true, country: true },
    orderBy: { createdAt: 'asc' },
  });

  if (movies.length === 0) {
    console.log('В базе нет фильмов для обогащения.');
    return;
  }

  console.log(
    `Найдено фильмов: ${movies.length}. Режим: ${force ? 'полное обновление (--force)' : 'заполнение недостающих полей'}.`
  );
  if (!omdbApiKey) {
    console.log(
      'OMDB_API_KEY не задан — imdbRating обновляться не будет (остальные данные возьмутся из TMDB).'
    );
  }

  let updatedCount = 0;

  for (const movie of movies) {
    const needsEnrichment =
      force ||
      !movie.posterUrl ||
      !movie.year ||
      !movie.originalTitle ||
      !movie.description ||
      !movie.descriptionRu ||
      movie.imdbRating == null ||
      movie.otherRating == null ||
      !movie.countryId ||
      movie.genres.length === 0;

    if (!needsEnrichment) {
      console.log(`✓ [skip] "${movie.title}" — все поля уже заполнены`);
      continue;
    }

    try {
      const meta = await fetchMovieMetadata({
        title: movie.title,
        titleRu: movie.titleRu,
        originalTitle: movie.originalTitle,
        year: movie.year,
        tmdbApiKey,
        omdbApiKey,
      });

      if (!meta) {
        console.warn(`⚠ [not found] "${movie.title}" (${movie.year ?? '?'})`);
        continue;
      }

      const data: Record<string, unknown> = {};
      const updatedFields: string[] = [];

      if (meta.posterUrl && (force || !movie.posterUrl)) {
        data.posterUrl = meta.posterUrl;
        updatedFields.push('posterUrl');
      }
      if (meta.originalTitle && (force || !movie.originalTitle)) {
        data.originalTitle = meta.originalTitle;
        updatedFields.push('originalTitle');
      }
      if (meta.year && (force || !movie.year)) {
        data.year = meta.year;
        updatedFields.push('year');
      }
      if (meta.title && force) {
        data.title = meta.title;
        updatedFields.push('title');
      }
      if (meta.titleRu && (force || !movie.titleRu)) {
        data.titleRu = meta.titleRu;
        updatedFields.push('titleRu');
      }
      if (meta.description && (force || !movie.description)) {
        data.description = meta.description;
        updatedFields.push('description');
      }
      if (meta.descriptionRu && (force || !movie.descriptionRu)) {
        data.descriptionRu = meta.descriptionRu;
        updatedFields.push('descriptionRu');
      }
      if (meta.imdbRating != null && (force || movie.imdbRating == null)) {
        data.imdbRating = meta.imdbRating;
        updatedFields.push(`imdbRating=${meta.imdbRating}`);
      }
      if (meta.tmdbRating != null && (force || movie.otherRating == null)) {
        data.otherRating = meta.tmdbRating;
        data.otherRatingSource = 'TMDB';
        updatedFields.push(`otherRating(TMDB)=${meta.tmdbRating}`);
      }

      if (meta.country && (force || !movie.countryId)) {
        const country = await prisma.country.upsert({
          where: { slug: meta.country.slug },
          update: {},
          create: meta.country,
        });
        data.country = { connect: { id: country.id } };
        updatedFields.push(`country=${country.slug}`);
      }

      if (meta.genres.length > 0 && (force || movie.genres.length === 0)) {
        const genreIds: { id: string }[] = [];
        for (const g of meta.genres) {
          const genre = await prisma.genre.upsert({
            where: { slug: g.slug },
            update: {},
            create: g,
          });
          genreIds.push({ id: genre.id });
        }
        data.genres = force ? { set: genreIds } : { connect: genreIds };
        updatedFields.push(`genres(${genreIds.length})`);
      }

      if (updatedFields.length === 0) {
        console.log(`— [no changes] "${movie.title}"`);
        continue;
      }

      await prisma.movie.update({
        where: { id: movie.id },
        data,
      });

      updatedCount += 1;
      console.log(
        `✓ [updated] "${movie.title}" (${meta.mediaType}#${meta.tmdbId}): ${updatedFields.join(', ')}`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`✗ [error] "${movie.title}": ${message}`);
    }
  }

  console.log(
    `Готово. Обновлено фильмов: ${updatedCount} из ${movies.length}.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
