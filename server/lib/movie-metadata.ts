import axios, { type AxiosInstance } from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const OMDB_BASE_URL = 'https://www.omdbapi.com';

export type MediaType = 'movie' | 'tv';

export interface TmdbGenrePair {
  slug: string;
  name: string;
  nameRu: string;
}

export interface TmdbCountryPair {
  slug: string;
  name: string;
  nameRu: string;
}

export interface TmdbSearchCandidate {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  originalTitle: string | null;
  year: number | null;
  posterUrl: string | null;
  overview: string | null;
}

export interface MovieMetadata {
  tmdbId: number;
  mediaType: MediaType;
  imdbId: string | null;
  title: string;
  titleRu: string;
  originalTitle: string | null;
  year: number | null;
  posterUrl: string | null;
  description: string | null;
  descriptionRu: string | null;
  tmdbRating: number | null;
  imdbRating: number | null;
  genres: TmdbGenrePair[];
  country: TmdbCountryPair | null;
}

interface TmdbSearchResult {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string | null;
  popularity?: number;
}

interface TmdbGenre {
  id: number;
  name: string;
}

interface TmdbProductionCountry {
  iso_3166_1: string;
  name: string;
}

interface TmdbDetailsResponse {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string | null;
  vote_average?: number;
  genres?: TmdbGenre[];
  production_countries?: TmdbProductionCountry[];
  origin_country?: string[];
  external_ids?: {
    imdb_id?: string | null;
  };
}

interface OmdbResponse {
  Response: 'True' | 'False';
  imdbRating?: string;
  Error?: string;
}

const COUNTRY_RU_NAMES: Record<
  string,
  { slug: string; name: string; nameRu: string }
> = {
  SE: { slug: 'sweden', name: 'Sweden', nameRu: 'Швеция' },
  US: { slug: 'usa', name: 'USA', nameRu: 'США' },
  KR: { slug: 'korea', name: 'South Korea', nameRu: 'Корея' },
  GB: { slug: 'uk', name: 'United Kingdom', nameRu: 'Великобритания' },
  CZ: { slug: 'czech', name: 'Czechia', nameRu: 'Чехия' },
  FR: { slug: 'france', name: 'France', nameRu: 'Франция' },
  DE: { slug: 'germany', name: 'Germany', nameRu: 'Германия' },
  IT: { slug: 'italy', name: 'Italy', nameRu: 'Италия' },
  JP: { slug: 'japan', name: 'Japan', nameRu: 'Япония' },
  RU: { slug: 'russia', name: 'Russia', nameRu: 'Россия' },
  IE: { slug: 'ireland', name: 'Ireland', nameRu: 'Ирландия' },
  ES: { slug: 'spain', name: 'Spain', nameRu: 'Испания' },
  CA: { slug: 'canada', name: 'Canada', nameRu: 'Канада' },
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseYear(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const match = /^(\d{4})/.exec(dateStr);
  return match ? Number(match[1]) : null;
}

function createTmdbClient(apiKey: string): AxiosInstance {
  const isBearer = apiKey.startsWith('eyJ');
  return axios.create({
    baseURL: TMDB_BASE_URL,
    timeout: 15_000,
    ...(isBearer
      ? { headers: { Authorization: `Bearer ${apiKey}` } }
      : { params: { api_key: apiKey } }),
  });
}

function scoreCandidate(
  item: TmdbSearchResult,
  targetYear?: number | null
): number {
  let score = 0;
  if (item.media_type === 'movie') score += 10;
  else if (item.media_type === 'tv') score += 5;
  else return -1;

  const itemYear = parseYear(item.release_date ?? item.first_air_date);
  if (targetYear && itemYear) {
    const diff = Math.abs(itemYear - targetYear);
    if (diff === 0) score += 100;
    else if (diff === 1) score += 50;
    else score -= diff;
  }

  return score;
}

async function searchTmdb(
  client: AxiosInstance,
  queries: string[],
  year?: number | null
): Promise<{ id: number; mediaType: MediaType } | null> {
  for (const rawQuery of queries) {
    const query = rawQuery.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (!query) continue;

    const { data } = await client.get<{ results: TmdbSearchResult[] }>(
      '/search/multi',
      { params: { query, language: 'en-US', include_adult: false } }
    );

    const candidates = (data.results ?? [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .map((r) => ({ item: r, score: scoreCandidate(r, year) }))
      .sort((a, b) => b.score - a.score);

    if (candidates.length > 0) {
      const best = candidates[0].item;
      return {
        id: best.id,
        mediaType: best.media_type as MediaType,
      };
    }
  }
  return null;
}

export async function searchTmdbCandidates(options: {
  query: string;
  year?: number | null;
  tmdbApiKey: string;
}): Promise<TmdbSearchCandidate[]> {
  const client = createTmdbClient(options.tmdbApiKey);
  const query = options.query.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  if (!query) return [];

  const { data } = await client.get<{ results: TmdbSearchResult[] }>(
    '/search/multi',
    { params: { query, language: 'ru-RU', include_adult: false } }
  );

  const items = (data.results ?? []).filter(
    (r) => r.media_type === 'movie' || r.media_type === 'tv'
  );

  const sorted = options.year
    ? [...items].sort(
        (a, b) =>
          scoreCandidate(b, options.year) - scoreCandidate(a, options.year)
      )
    : items;

  return sorted.slice(0, 8).map((r) => ({
    tmdbId: r.id,
    mediaType: r.media_type as MediaType,
    title: r.title ?? r.name ?? '',
    originalTitle: r.original_title ?? r.original_name ?? null,
    year: parseYear(r.release_date ?? r.first_air_date),
    posterUrl: r.poster_path ? `${TMDB_IMAGE_BASE}${r.poster_path}` : null,
    overview: r.overview?.trim() || null,
  }));
}

export async function fetchOmdbImdbRating(
  imdbId: string,
  omdbApiKey: string
): Promise<number | null> {
  const { data } = await axios.get<OmdbResponse>(OMDB_BASE_URL, {
    timeout: 15_000,
    params: { i: imdbId, apikey: omdbApiKey },
  });

  if (
    data.Response !== 'True' ||
    !data.imdbRating ||
    data.imdbRating === 'N/A'
  ) {
    return null;
  }
  const parsed = Number(data.imdbRating);
  return Number.isFinite(parsed) ? parsed : null;
}

function buildGenres(
  enGenres: TmdbGenre[] = [],
  ruGenres: TmdbGenre[] = []
): TmdbGenrePair[] {
  const ruById = new Map(ruGenres.map((g) => [g.id, g.name]));
  return enGenres
    .map((g) => {
      const slug = slugify(g.name === 'Science Fiction' ? 'sci-fi' : g.name);
      if (!slug) return null;
      return {
        slug,
        name: g.name,
        nameRu: ruById.get(g.id) ?? g.name,
      };
    })
    .filter((g): g is TmdbGenrePair => g !== null);
}

function buildCountry(detailsEn: TmdbDetailsResponse): TmdbCountryPair | null {
  const first = detailsEn.production_countries?.[0];
  const iso = first?.iso_3166_1 ?? detailsEn.origin_country?.[0];
  if (!iso) return null;

  const known = COUNTRY_RU_NAMES[iso.toUpperCase()];
  if (known) return known;

  const name = first?.name ?? iso.toUpperCase();
  const slug = slugify(name);
  return slug ? { slug, name, nameRu: name } : null;
}

export async function fetchMovieMetadata(options: {
  title?: string;
  titleRu?: string | null;
  originalTitle?: string | null;
  year?: number | null;
  tmdbId?: number;
  mediaType?: MediaType;
  tmdbApiKey: string;
  omdbApiKey?: string;
}): Promise<MovieMetadata | null> {
  const client = createTmdbClient(options.tmdbApiKey);

  const found =
    options.tmdbId && options.mediaType
      ? { id: options.tmdbId, mediaType: options.mediaType }
      : await searchTmdb(
          client,
          [
            options.title ?? '',
            options.originalTitle ?? '',
            options.titleRu ?? '',
          ],
          options.year
        );
  if (!found) return null;

  const path = `/${found.mediaType}/${found.id}`;
  const [enRes, ruRes] = await Promise.all([
    client.get<TmdbDetailsResponse>(path, {
      params: { language: 'en-US', append_to_response: 'external_ids' },
    }),
    client.get<TmdbDetailsResponse>(path, {
      params: { language: 'ru-RU' },
    }),
  ]);

  const en = enRes.data;
  const ru = ruRes.data;

  const title = en.title ?? en.name ?? options.title ?? '';
  const titleRu = ru.title ?? ru.name ?? options.titleRu ?? title;
  const originalTitle =
    en.original_title ?? en.original_name ?? options.originalTitle ?? null;
  const year =
    parseYear(en.release_date ?? en.first_air_date) ?? options.year ?? null;
  const posterPath = en.poster_path ?? ru.poster_path ?? null;
  const posterUrl = posterPath ? `${TMDB_IMAGE_BASE}${posterPath}` : null;

  const imdbId = en.external_ids?.imdb_id ?? null;
  const tmdbRating =
    typeof en.vote_average === 'number' && en.vote_average > 0
      ? Math.round(en.vote_average * 10) / 10
      : null;

  let imdbRating: number | null = null;
  if (imdbId && options.omdbApiKey) {
    imdbRating = await fetchOmdbImdbRating(imdbId, options.omdbApiKey);
  }

  return {
    tmdbId: found.id,
    mediaType: found.mediaType,
    imdbId,
    title,
    titleRu,
    originalTitle,
    year,
    posterUrl,
    description: en.overview?.trim() || null,
    descriptionRu: ru.overview?.trim() || null,
    tmdbRating,
    imdbRating,
    genres: buildGenres(en.genres, ru.genres),
    country: buildCountry(en),
  };
}
