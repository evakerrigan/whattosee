import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/async-handler.js';
import { localizeNamed, namedSelect, parseLocale } from '../lib/localize.js';

const router = Router();

// GET /api/genres?lang= — жанры со счётчиком фильмов (для селекта фильтров).
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const locale = parseLocale(req.query);

    const genres = await prisma.genre.findMany({
      select: {
        ...namedSelect,
        _count: { select: { movies: true } },
      },
      // Сортируем по тому языку, который увидит пользователь.
      orderBy: locale === 'ru' ? { nameRu: 'asc' } : { name: 'asc' },
    });

    res.json(genres.map((genre) => localizeNamed(genre, locale)));
  })
);

export default router;
