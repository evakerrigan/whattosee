import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/async-handler.js';
import { pickLocale, type Locale } from '../lib/localize.js';

const router = Router();

const SITE_TITLE = 'what to see — cinema not for everyone';
const SITE_DESCRIPTION =
  'Special films, personally vetted. No blockbusters — only films that leave a mark and ask to be rewatched.';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function truncate(text: string, maxLength = 200): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

// GET /api/og/movie/:id?lang=ru|en — HTML с Open Graph мета-тегами для ботов мессенджеров.
router.get(
  '/movie/:id',
  asyncHandler(async (req, res) => {
    const locale: Locale = req.query.lang === 'en' ? 'en' : 'ru';

    const movie = await prisma.movie.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        title: true,
        titleRu: true,
        year: true,
        posterUrl: true,
        description: true,
        descriptionRu: true,
        review: true,
        reviewRu: true,
      },
    });

    const protoHeader = req.headers['x-forwarded-proto'];
    const proto = Array.isArray(protoHeader)
      ? protoHeader[0]
      : (protoHeader ?? req.protocol ?? 'https');
    const hostHeader = req.headers['x-forwarded-host'] ?? req.get('host');
    const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
    const origin = host ? `${proto}://${host}` : '';

    const pageUrl = origin
      ? `${origin}/movies/${req.params.id}?lang=${locale}`
      : '';
    const fallbackImage = origin ? `${origin}/og-image.png` : '/og-image.png';

    const movieTitle = movie
      ? pickLocale(movie.title, movie.titleRu, locale)
      : '';
    const ogTitle = movie
      ? `${movieTitle}${movie.year ? ` (${movie.year})` : ''} — what to see`
      : SITE_TITLE;

    const rawDescription = movie
      ? locale === 'ru'
        ? movie.reviewRu ||
          movie.descriptionRu ||
          movie.review ||
          movie.description ||
          SITE_DESCRIPTION
        : movie.review ||
          movie.description ||
          movie.reviewRu ||
          movie.descriptionRu ||
          SITE_DESCRIPTION
      : SITE_DESCRIPTION;
    const ogDescription = truncate(rawDescription);

    const ogImage = movie?.posterUrl || fallbackImage;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=86400, stale-while-revalidate=604800'
    );
    if (!movie) {
      res.status(404);
    }

    res.send(`<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(ogTitle)}</title>
    <meta name="description" content="${escapeHtml(ogDescription)}" />
    <meta property="og:type" content="video.movie" />
    <meta property="og:site_name" content="what to see" />
    ${pageUrl ? `<meta property="og:url" content="${escapeHtml(pageUrl)}" />` : ''}
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(ogDescription)}" />
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(ogDescription)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  </head>
  <body>
    <h1>${escapeHtml(ogTitle)}</h1>
    <p>${escapeHtml(ogDescription)}</p>
  </body>
</html>`);
  })
);

export default router;
