import 'dotenv/config';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaNeon } from '@prisma/adapter-neon';
import {
  PrismaClient,
  type MovieMood,
} from '../server/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL не задан (см. .env)');
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
});

interface BackupSnapshot {
  createdAt: string;
  genres: { slug: string; name: string; nameRu: string }[];
  countries: { slug: string; name: string; nameRu: string }[];
  healings: {
    slug: string;
    title: string;
    titleRu: string;
    description: string | null;
    descriptionRu: string | null;
  }[];
  movies: {
    id: string;
    title: string;
    titleRu: string;
    originalTitle: string | null;
    year: number | null;
    posterUrl: string | null;
    mood: MovieMood | null;
    imdbRating: number | null;
    otherRating: number | null;
    otherRatingSource: string | null;
    description: string;
    descriptionRu: string;
    review: string;
    reviewRu: string;
    isWomensClub: boolean;
    isBestDramas: boolean;
    isNotForEveryone: boolean;
    isIt: boolean;
    createdAt: string;
    countrySlug: string | null;
    genreSlugs: string[];
    healingSlugs: string[];
  }[];
}

async function main() {
  const args = process.argv.slice(2);
  const replace = args.includes('--replace');
  const fileArg = args.find((arg) => !arg.startsWith('--'));
  const targetPath = resolve(
    process.cwd(),
    fileArg ?? 'prisma/backups/latest.json'
  );

  if (!existsSync(targetPath)) {
    throw new Error(
      `Файл бэкапа не найден: ${targetPath}\nСначала создай бэкап командой npm run db:backup`
    );
  }

  const snapshot = JSON.parse(
    readFileSync(targetPath, 'utf8')
  ) as BackupSnapshot;

  for (const g of snapshot.genres) {
    await prisma.genre.upsert({
      where: { slug: g.slug },
      update: { name: g.name, nameRu: g.nameRu },
      create: g,
    });
  }

  for (const c of snapshot.countries) {
    await prisma.country.upsert({
      where: { slug: c.slug },
      update: { name: c.name, nameRu: c.nameRu },
      create: c,
    });
  }

  for (const h of snapshot.healings) {
    await prisma.healing.upsert({
      where: { slug: h.slug },
      update: {
        title: h.title,
        titleRu: h.titleRu,
        description: h.description,
        descriptionRu: h.descriptionRu,
      },
      create: h,
    });
  }

  if (replace) {
    await prisma.movie.deleteMany();
  }

  for (const m of snapshot.movies) {
    const baseFields = {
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
    };

    await prisma.movie.upsert({
      where: { id: m.id },
      update: {
        ...baseFields,
        country: m.countrySlug
          ? { connect: { slug: m.countrySlug } }
          : { disconnect: true },
        genres: { set: m.genreSlugs.map((slug) => ({ slug })) },
        healings: { set: m.healingSlugs.map((slug) => ({ slug })) },
      },
      create: {
        id: m.id,
        ...baseFields,
        createdAt: new Date(m.createdAt),
        ...(m.countrySlug
          ? { country: { connect: { slug: m.countrySlug } } }
          : {}),
        genres: { connect: m.genreSlugs.map((slug) => ({ slug })) },
        healings: { connect: m.healingSlugs.map((slug) => ({ slug })) },
      },
    });
  }

  console.log(
    `Восстановлено из ${targetPath} (снимок от ${snapshot.createdAt}):\n` +
      `Фильмов: ${snapshot.movies.length}, жанров: ${snapshot.genres.length}, стран: ${snapshot.countries.length}, лечебник: ${snapshot.healings.length}`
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
