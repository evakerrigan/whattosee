import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/async-handler.js';
import {
  localizeMovieCard,
  movieCardSelect,
  parseLocale,
  pickLocale,
} from '../lib/localize.js';

const router = Router();

const listQuerySchema = z.object({
  genre: z.string().min(1).optional(),
  country: z.string().min(1).optional(),
  mood: z.enum(['uplifting', 'heavy']).optional(),
  healing: z.string().min(1).optional(),
  inHealing: z.enum(['true', 'false']).optional(),
  womensClub: z.enum(['true', 'false']).optional(),
  bestDramas: z.enum(['true', 'false']).optional(),
  notForEveryone: z.enum(['true', 'false']).optional(),
  it: z.enum(['true', 'false']).optional(),
});

// GET /api/movies?genre=&country=&mood=&healing=&womensClub=&bestDramas=&notForEveryone=&it=&lang=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = listQuerySchema.parse(req.query);
    const locale = parseLocale(req.query);

    const movies = await prisma.movie.findMany({
      where: {
        ...(q.genre ? { genres: { some: { slug: q.genre } } } : {}),
        ...(q.country ? { country: { slug: q.country } } : {}),
        ...(q.mood
          ? { mood: q.mood === 'uplifting' ? 'UPLIFTING' : 'HEAVY' }
          : {}),
        ...(q.healing ? { healings: { some: { slug: q.healing } } } : {}),
        ...(q.inHealing === 'true' ? { healings: { some: {} } } : {}),
        ...(q.womensClub === 'true' ? { isWomensClub: true } : {}),
        ...(q.bestDramas === 'true' ? { isBestDramas: true } : {}),
        ...(q.notForEveryone === 'true' ? { isNotForEveryone: true } : {}),
        ...(q.it === 'true' ? { isIt: true } : {}),
      },
      select: movieCardSelect,
      orderBy: { createdAt: 'desc' },
    });

    res.json(movies.map((movie) => localizeMovieCard(movie, locale)));
  })
);

// GET /api/movies/:id — детальная карточка
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const locale = parseLocale(req.query);

    const movie = await prisma.movie.findUnique({
      where: { id: req.params.id },
      select: {
        ...movieCardSelect,
        description: true,
        descriptionRu: true,
        review: true,
        reviewRu: true,
        healings: { select: { slug: true, title: true, titleRu: true } },
      },
    });

    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }

    const { description, descriptionRu, review, reviewRu, healings, ...card } =
      movie;

    res.json({
      ...localizeMovieCard(card, locale),
      description: pickLocale(description, descriptionRu, locale),
      review: pickLocale(review, reviewRu, locale),
      healings: healings.map(({ slug, title, titleRu }) => ({
        slug,
        title: pickLocale(title, titleRu, locale),
      })),
    });
  })
);

export default router;
