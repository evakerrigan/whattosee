import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../server/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL не задан (см. .env)');
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
});

function formatTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    date.getFullYear(),
    '-',
    pad(date.getMonth() + 1),
    '-',
    pad(date.getDate()),
    '_',
    pad(date.getHours()),
    '-',
    pad(date.getMinutes()),
    '-',
    pad(date.getSeconds()),
  ].join('');
}

async function main() {
  const [genres, countries, healings, movies] = await Promise.all([
    prisma.genre.findMany({ orderBy: { slug: 'asc' } }),
    prisma.country.findMany({ orderBy: { slug: 'asc' } }),
    prisma.healing.findMany({ orderBy: { slug: 'asc' } }),
    prisma.movie.findMany({
      include: {
        country: { select: { slug: true } },
        genres: { select: { slug: true } },
        healings: { select: { slug: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const now = new Date();
  const snapshot = {
    createdAt: now.toISOString(),
    genres: genres.map(({ slug, name, nameRu }) => ({ slug, name, nameRu })),
    countries: countries.map(({ slug, name, nameRu }) => ({
      slug,
      name,
      nameRu,
    })),
    healings: healings.map(
      ({ slug, title, titleRu, description, descriptionRu }) => ({
        slug,
        title,
        titleRu,
        description,
        descriptionRu,
      })
    ),
    movies: movies.map((m) => ({
      id: m.id,
      title: m.title,
      titleRu: m.titleRu,
      originalTitle: m.originalTitle,
      year: m.year,
      posterUrl: m.posterUrl,
      mood: m.mood,
      imdbRating: m.imdbRating,
      otherRating: m.otherRating,
      otherRatingSource: m.otherRatingSource,
      description: m.description,
      descriptionRu: m.descriptionRu,
      review: m.review,
      reviewRu: m.reviewRu,
      isWomensClub: m.isWomensClub,
      isBestDramas: m.isBestDramas,
      isNotForEveryone: m.isNotForEveryone,
      isIt: m.isIt,
      createdAt: m.createdAt.toISOString(),
      countrySlug: m.country?.slug ?? null,
      genreSlugs: m.genres.map((g) => g.slug),
      healingSlugs: m.healings.map((h) => h.slug),
    })),
  };

  const backupsDir = resolve(process.cwd(), 'prisma/backups');
  mkdirSync(backupsDir, { recursive: true });

  const json = JSON.stringify(snapshot, null, 2);
  const datedFile = resolve(backupsDir, `backup-${formatTimestamp(now)}.json`);
  const latestFile = resolve(backupsDir, 'latest.json');

  writeFileSync(datedFile, json, 'utf8');
  writeFileSync(latestFile, json, 'utf8');

  console.log(
    `Бэкап сохранён: ${datedFile}\n` +
      `Также обновлён: ${latestFile}\n` +
      `Записей — фильмов: ${snapshot.movies.length}, жанров: ${snapshot.genres.length}, стран: ${snapshot.countries.length}, лечебник: ${snapshot.healings.length}`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
