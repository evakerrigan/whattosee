import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/async-handler.js';
import {
  fetchMovieMetadata,
  searchTmdbCandidates,
} from '../lib/movie-metadata.js';
import {
  clearAdminSessionCookie,
  isAdminConfigured,
  isAdminRequest,
  requireAdmin,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '../lib/admin-auth.js';

const router = Router();

const loginSchema = z.object({
  password: z.string().min(1),
});

const searchSchema = z.object({
  query: z.string().min(1),
  year: z.number().int().min(1880).max(2100).optional(),
});

const lookupSchema = z.object({
  query: z.string().min(1).optional(),
  year: z.number().int().min(1880).max(2100).optional(),
  tmdbId: z.number().int().positive().optional(),
  mediaType: z.enum(['movie', 'tv']).optional(),
});

const genreInputSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  nameRu: z.string().min(1),
});

const countryInputSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  nameRu: z.string().min(1),
});

const createMovieSchema = z.object({
  title: z.string().min(1),
  titleRu: z.string().min(1),
  originalTitle: z.string().nullable().optional(),
  year: z.number().int().min(1880).max(2100).nullable().optional(),
  posterUrl: z.string().url().nullable().optional(),
  mood: z.enum(['UPLIFTING', 'HEAVY']).nullable().optional(),
  imdbRating: z.number().min(0).max(10).nullable().optional(),
  otherRating: z.number().min(0).max(10).nullable().optional(),
  otherRatingSource: z.string().nullable().optional(),
  description: z.string(),
  descriptionRu: z.string(),
  review: z.string(),
  reviewRu: z.string(),
  country: countryInputSchema.nullable().optional(),
  genres: z.array(genreInputSchema).default([]),
  healingSlugs: z.array(z.string()).default([]),
  isWomensClub: z.boolean().default(false),
  isBestDramas: z.boolean().default(false),
  isNotForEveryone: z.boolean().default(false),
  isIt: z.boolean().default(false),
});

const patchMovieSchema = createMovieSchema.partial();

router.get('/me', (req, res) => {
  res.json({
    configured: isAdminConfigured(),
    authenticated: isAdminRequest(req),
  });
});

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    if (!isAdminConfigured()) {
      res.status(503).json({ error: 'ADMIN_PASSWORD is not configured' });
      return;
    }

    const { password } = loginSchema.parse(req.body);
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Invalid password' });
      return;
    }

    setAdminSessionCookie(res);
    res.json({ ok: true });
  })
);

router.post('/logout', (_req, res) => {
  clearAdminSessionCookie(res);
  res.json({ ok: true });
});

router.use(requireAdmin);

router.post(
  '/search',
  asyncHandler(async (req, res) => {
    const tmdbApiKey = process.env.TMDB_API_KEY?.trim();
    if (!tmdbApiKey) {
      res.status(503).json({ error: 'TMDB_API_KEY is not configured' });
      return;
    }

    const { query, year } = searchSchema.parse(req.body);
    const results = await searchTmdbCandidates({
      query,
      year: year ?? null,
      tmdbApiKey,
    });

    res.json({ results });
  })
);

router.post(
  '/lookup',
  asyncHandler(async (req, res) => {
    const tmdbApiKey = process.env.TMDB_API_KEY?.trim();
    if (!tmdbApiKey) {
      res.status(503).json({ error: 'TMDB_API_KEY is not configured' });
      return;
    }

    const { query, year, tmdbId, mediaType } = lookupSchema.parse(req.body);
    const omdbApiKey = process.env.OMDB_API_KEY?.trim() || undefined;

    const meta = await fetchMovieMetadata({
      title: query,
      year: year ?? null,
      tmdbId,
      mediaType,
      tmdbApiKey,
      omdbApiKey,
    });

    if (!meta) {
      res.status(404).json({ error: 'Movie not found on TMDB' });
      return;
    }

    res.json(meta);
  })
);

router.get(
  '/movies',
  asyncHandler(async (_req, res) => {
    const movies = await prisma.movie.findMany({
      include: {
        country: true,
        genres: true,
        healings: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(movies);
  })
);

router.post(
  '/movies',
  asyncHandler(async (req, res) => {
    const input = createMovieSchema.parse(req.body);

    let countryId: string | undefined;
    if (input.country) {
      const country = await prisma.country.upsert({
        where: { slug: input.country.slug },
        update: {},
        create: input.country,
      });
      countryId = country.id;
    }

    const genreIds: { id: string }[] = [];
    for (const g of input.genres) {
      const genre = await prisma.genre.upsert({
        where: { slug: g.slug },
        update: {},
        create: g,
      });
      genreIds.push({ id: genre.id });
    }

    const movie = await prisma.movie.create({
      data: {
        title: input.title,
        titleRu: input.titleRu,
        originalTitle: input.originalTitle ?? null,
        year: input.year ?? null,
        posterUrl: input.posterUrl ?? null,
        mood: input.mood ?? null,
        imdbRating: input.imdbRating ?? null,
        otherRating: input.otherRating ?? null,
        otherRatingSource: input.otherRatingSource ?? null,
        description: input.description,
        descriptionRu: input.descriptionRu,
        review: input.review,
        reviewRu: input.reviewRu,
        isWomensClub: input.isWomensClub,
        isBestDramas: input.isBestDramas,
        isNotForEveryone: input.isNotForEveryone,
        isIt: input.isIt,
        ...(countryId ? { country: { connect: { id: countryId } } } : {}),
        ...(genreIds.length > 0 ? { genres: { connect: genreIds } } : {}),
        ...(input.healingSlugs.length > 0
          ? {
              healings: {
                connect: input.healingSlugs.map((slug) => ({ slug })),
              },
            }
          : {}),
      },
      include: {
        country: true,
        genres: true,
        healings: true,
      },
    });

    res.status(201).json(movie);
  })
);

router.patch(
  '/movies/:id',
  asyncHandler(async (req, res) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const input = patchMovieSchema.parse(req.body);

    let countryUpdate:
      | { connect: { id: string } }
      | { disconnect: true }
      | undefined;
    if (input.country === null) {
      countryUpdate = { disconnect: true };
    } else if (input.country) {
      const country = await prisma.country.upsert({
        where: { slug: input.country.slug },
        update: {},
        create: input.country,
      });
      countryUpdate = { connect: { id: country.id } };
    }

    let genresUpdate: { set: { id: string }[] } | undefined;
    if (input.genres !== undefined) {
      const genreIds: { id: string }[] = [];
      for (const g of input.genres) {
        const genre = await prisma.genre.upsert({
          where: { slug: g.slug },
          update: {},
          create: g,
        });
        genreIds.push({ id: genre.id });
      }
      genresUpdate = { set: genreIds };
    }

    const movie = await prisma.movie.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.titleRu !== undefined ? { titleRu: input.titleRu } : {}),
        ...(input.originalTitle !== undefined
          ? { originalTitle: input.originalTitle }
          : {}),
        ...(input.year !== undefined ? { year: input.year } : {}),
        ...(input.posterUrl !== undefined
          ? { posterUrl: input.posterUrl }
          : {}),
        ...(input.imdbRating !== undefined
          ? { imdbRating: input.imdbRating }
          : {}),
        ...(input.otherRating !== undefined
          ? { otherRating: input.otherRating }
          : {}),
        ...(input.otherRatingSource !== undefined
          ? { otherRatingSource: input.otherRatingSource }
          : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.descriptionRu !== undefined
          ? { descriptionRu: input.descriptionRu }
          : {}),
        ...(input.review !== undefined ? { review: input.review } : {}),
        ...(input.reviewRu !== undefined ? { reviewRu: input.reviewRu } : {}),
        ...(input.isWomensClub !== undefined
          ? { isWomensClub: input.isWomensClub }
          : {}),
        ...(input.isBestDramas !== undefined
          ? { isBestDramas: input.isBestDramas }
          : {}),
        ...(input.isNotForEveryone !== undefined
          ? { isNotForEveryone: input.isNotForEveryone }
          : {}),
        ...(input.isIt !== undefined ? { isIt: input.isIt } : {}),
        ...(input.mood !== undefined ? { mood: input.mood } : {}),
        ...(countryUpdate ? { country: countryUpdate } : {}),
        ...(genresUpdate ? { genres: genresUpdate } : {}),
        ...(input.healingSlugs !== undefined
          ? {
              healings: {
                set: input.healingSlugs.map((slug) => ({ slug })),
              },
            }
          : {}),
      },
      include: {
        country: true,
        genres: true,
        healings: true,
      },
    });
    res.json(movie);
  })
);

router.delete(
  '/movies/:id',
  asyncHandler(async (req, res) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await prisma.movie.delete({ where: { id } });
    res.json({ ok: true });
  })
);

export default router;
