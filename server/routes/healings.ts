import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/async-handler.js';
import {
  localizeMovieCard,
  movieCardSelect,
  parseLocale,
  pickLocale,
} from '../lib/localize.js';

const router = Router();

// GET /api/healings?lang= — список «лечебных» категорий.
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const locale = parseLocale(req.query);

    const healings = await prisma.healing.findMany({
      select: {
        slug: true,
        title: true,
        titleRu: true,
        description: true,
        descriptionRu: true,
        _count: { select: { movies: true } },
      },
      // Сортируем по тому языку, который увидит пользователь.
      orderBy: locale === 'ru' ? { titleRu: 'asc' } : { title: 'asc' },
    });

    res.json(
      healings.map(({ titleRu, descriptionRu, ...healing }) => ({
        ...healing,
        title: pickLocale(healing.title, titleRu, locale),
        description: pickLocale(healing.description, descriptionRu, locale),
      }))
    );
  })
);

// GET /api/healings/:slug — категория + её фильмы (карточки).
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const locale = parseLocale(req.query);

    const healing = await prisma.healing.findUnique({
      where: { slug: req.params.slug },
      select: {
        slug: true,
        title: true,
        titleRu: true,
        description: true,
        descriptionRu: true,
        movies: {
          select: movieCardSelect,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!healing) {
      res.status(404).json({ error: 'Healing category not found' });
      return;
    }

    res.json({
      slug: healing.slug,
      title: pickLocale(healing.title, healing.titleRu, locale),
      description: pickLocale(
        healing.description,
        healing.descriptionRu,
        locale
      ),
      movies: healing.movies.map((movie) => localizeMovieCard(movie, locale)),
    });
  })
);

export default router;
