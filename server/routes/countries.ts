import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/async-handler.js';
import { localizeNamed, namedSelect, parseLocale } from '../lib/localize.js';

const router = Router();

// GET /api/countries?lang= — страны со счётчиком фильмов (для селекта фильтров).
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const locale = parseLocale(req.query);

    const countries = await prisma.country.findMany({
      select: {
        ...namedSelect,
        _count: { select: { movies: true } },
      },
      // Сортируем по тому языку, который увидит пользователь.
      orderBy: locale === 'ru' ? { nameRu: 'asc' } : { name: 'asc' },
    });

    res.json(countries.map((country) => localizeNamed(country, locale)));
  })
);

export default router;
