import { useState, type FormEvent } from 'react';
import { useHealings } from '@/features/healing';
import {
  useAdminCreateMovie,
  useAdminDeleteMovie,
  useAdminLogin,
  useAdminLogout,
  useAdminLookup,
  useAdminMovies,
  useAdminSearch,
  useAdminSession,
  useAdminUpdateMovie,
  type AdminCountryInput,
  type AdminGenreInput,
  type AdminMovieItem,
  type SearchCandidate,
} from '@/features/admin/api';
import type { MovieMood } from '@/types/movie';
import styles from './admin.module.scss';

interface MovieFormState {
  title: string;
  titleRu: string;
  originalTitle: string;
  year: string;
  posterUrl: string;
  mood: MovieMood | '';
  imdbRating: string;
  otherRating: string;
  otherRatingSource: string;
  description: string;
  descriptionRu: string;
  review: string;
  reviewRu: string;
  country: AdminCountryInput | null;
  genres: AdminGenreInput[];
  healingSlugs: string[];
  isWomensClub: boolean;
  isBestDramas: boolean;
  isNotForEveryone: boolean;
  isIt: boolean;
}

const SCI_FI_GENRE: AdminGenreInput = {
  slug: 'sci-fi',
  name: 'Sci-Fi',
  nameRu: 'Фантастика',
};

const emptyForm: MovieFormState = {
  title: '',
  titleRu: '',
  originalTitle: '',
  year: '',
  posterUrl: '',
  mood: '',
  imdbRating: '',
  otherRating: '',
  otherRatingSource: 'TMDB',
  description: '',
  descriptionRu: '',
  review: '',
  reviewRu: '',
  country: null,
  genres: [],
  healingSlugs: [],
  isWomensClub: false,
  isBestDramas: false,
  isNotForEveryone: false,
  isIt: false,
};

export const AdminRoute = () => {
  const { data: session, isLoading: sessionLoading } = useAdminSession();
  const loginMutation = useAdminLogin();
  const logoutMutation = useAdminLogout();
  const searchMutation = useAdminSearch();
  const lookupMutation = useAdminLookup();
  const createMutation = useAdminCreateMovie();
  const updateMutation = useAdminUpdateMovie();
  const deleteMutation = useAdminDeleteMovie();

  const isAuthenticated = Boolean(session?.authenticated);
  const { data: movies } = useAdminMovies(isAuthenticated);
  const { data: healings } = useHealings();

  const [password, setPassword] = useState('');
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupYear, setLookupYear] = useState('');
  const [candidates, setCandidates] = useState<SearchCandidate[]>([]);
  const [searchEmpty, setSearchEmpty] = useState(false);
  const [movieSearch, setMovieSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MovieFormState>(emptyForm);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (sessionLoading) {
    return <p className={styles.muted}>Загрузка…</p>;
  }

  if (session && !session.configured) {
    return (
      <div className={`${styles.card} ${styles.loginCard}`}>
        <h1 className={styles.title}>Админка не настроена</h1>
        <p className={styles.muted}>
          Задай переменную окружения <code>ADMIN_PASSWORD</code> в{' '}
          <code>.env</code> (и в настройках Vercel для прода).
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const handleLogin = (e: FormEvent) => {
      e.preventDefault();
      loginMutation.mutate(password);
    };

    return (
      <form
        onSubmit={handleLogin}
        className={`${styles.card} ${styles.loginCard}`}
      >
        <h1 className={styles.title}>Вход для владельца</h1>
        <p className={styles.muted}>
          Закрытый раздел для добавления фильмов в подборку.
        </p>
        <div className={styles.field}>
          <label htmlFor="admin-password">Пароль</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
          />
        </div>
        {loginMutation.isError && (
          <p className={styles.error}>Неверный пароль.</p>
        )}
        <button
          type="submit"
          className={styles.btn}
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? 'Вхожу…' : 'Войти'}
        </button>
      </form>
    );
  }

  const selectCandidate = async (candidate: {
    tmdbId: number;
    mediaType: 'movie' | 'tv';
  }) => {
    setStatusMessage(null);
    const meta = await lookupMutation.mutateAsync({
      tmdbId: candidate.tmdbId,
      mediaType: candidate.mediaType,
    });

    setCandidates([]);
    setForm((prev) => ({
      ...prev,
      title: meta.title,
      titleRu: meta.titleRu,
      originalTitle: meta.originalTitle ?? '',
      year: meta.year ? String(meta.year) : '',
      posterUrl: meta.posterUrl ?? '',
      imdbRating: meta.imdbRating != null ? String(meta.imdbRating) : '',
      otherRating: meta.tmdbRating != null ? String(meta.tmdbRating) : '',
      otherRatingSource:
        meta.tmdbRating != null ? 'TMDB' : prev.otherRatingSource,
      description: meta.description ?? '',
      descriptionRu: meta.descriptionRu ?? '',
      country: meta.country,
      genres: meta.genres,
    }));
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSearchEmpty(false);
    setCandidates([]);
    if (!lookupQuery.trim()) return;

    const parsedYear = lookupYear.trim()
      ? Number(lookupYear.trim())
      : undefined;
    const results = await searchMutation.mutateAsync({
      query: lookupQuery.trim(),
      ...(parsedYear && Number.isFinite(parsedYear)
        ? { year: parsedYear }
        : {}),
    });

    if (results.length === 0) {
      setSearchEmpty(true);
      return;
    }

    if (results.length === 1) {
      await selectCandidate(results[0]);
      return;
    }

    setCandidates(results);
  };

  const toggleHealing = (slug: string) => {
    setForm((prev) => ({
      ...prev,
      healingSlugs: prev.healingSlugs.includes(slug)
        ? prev.healingSlugs.filter((s) => s !== slug)
        : [...prev.healingSlugs, slug],
    }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const payload = {
      title: form.title.trim(),
      titleRu: form.titleRu.trim() || form.title.trim(),
      originalTitle: form.originalTitle.trim() || null,
      year: form.year.trim() ? Number(form.year.trim()) : null,
      posterUrl: form.posterUrl.trim() || null,
      mood: form.mood || null,
      imdbRating: form.imdbRating.trim()
        ? Number(form.imdbRating.trim())
        : null,
      otherRating: form.otherRating.trim()
        ? Number(form.otherRating.trim())
        : null,
      otherRatingSource: form.otherRatingSource.trim() || null,
      description: form.description.trim(),
      descriptionRu: form.descriptionRu.trim() || form.description.trim(),
      review: form.review.trim() || form.reviewRu.trim(),
      reviewRu: form.reviewRu.trim() || form.review.trim(),
      country: form.country,
      genres: form.genres,
      healingSlugs: form.healingSlugs,
      isWomensClub: form.isWomensClub,
      isBestDramas: form.isBestDramas,
      isNotForEveryone: form.isNotForEveryone,
      isIt: form.isIt,
    };

    if (editingId) {
      await updateMutation.mutateAsync({ id: editingId, payload });
      setEditingId(null);
      setForm(emptyForm);
      setStatusMessage('Изменения сохранены.');
      return;
    }

    await createMutation.mutateAsync(payload);

    setForm(emptyForm);
    setLookupQuery('');
    setLookupYear('');
    setStatusMessage('Фильм добавлен в каталог.');
  };

  const startEdit = (m: AdminMovieItem) => {
    setStatusMessage(null);
    setEditingId(m.id);
    setForm({
      title: m.title,
      titleRu: m.titleRu,
      originalTitle: m.originalTitle ?? '',
      year: m.year ? String(m.year) : '',
      posterUrl: m.posterUrl ?? '',
      mood: m.mood ?? '',
      imdbRating: m.imdbRating != null ? String(m.imdbRating) : '',
      otherRating: m.otherRating != null ? String(m.otherRating) : '',
      otherRatingSource: m.otherRatingSource ?? 'TMDB',
      description: m.description,
      descriptionRu: m.descriptionRu,
      review: m.review,
      reviewRu: m.reviewRu,
      country: m.country,
      genres: m.genres,
      healingSlugs: m.healings.map((h) => h.slug),
      isWomensClub: m.isWomensClub,
      isBestDramas: m.isBestDramas,
      isNotForEveryone: m.isNotForEveryone,
      isIt: m.isIt,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setStatusMessage(null);
  };

  const searchLower = movieSearch.trim().toLowerCase();
  const filteredMovies = movies?.filter((m) => {
    if (!searchLower) return true;
    return (
      m.title.toLowerCase().includes(searchLower) ||
      m.titleRu.toLowerCase().includes(searchLower) ||
      (m.originalTitle ?? '').toLowerCase().includes(searchLower) ||
      (m.year ? String(m.year).includes(searchLower) : false)
    );
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const saveError = createMutation.isError || updateMutation.isError;

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <h1>Админка</h1>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={() => logoutMutation.mutate()}
        >
          Выйти
        </button>
      </header>

      <section className={styles.card}>
        <h2 className={styles.title}>1. Найти фильм в TMDB + OMDb</h2>
        <p className={styles.muted}>
          Введи название (на русском или английском), чтобы автоматически
          подтянуть постер, описания, жанры, страну и рейтинги.
        </p>
        <form onSubmit={handleLookup} className={styles.row}>
          <div
            className={styles.field}
            style={{ flex: '1 1 260px', marginBottom: 0 }}
          >
            <input
              type="text"
              placeholder="Например: Perfect Days или Идеальные дни"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
            />
          </div>
          <div
            className={styles.field}
            style={{ width: '110px', marginBottom: 0 }}
          >
            <input
              type="number"
              placeholder="Год"
              value={lookupYear}
              onChange={(e) => setLookupYear(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className={styles.btn}
            disabled={searchMutation.isPending || lookupMutation.isPending}
          >
            {searchMutation.isPending || lookupMutation.isPending
              ? 'Ищу…'
              : 'Найти'}
          </button>
        </form>
        {(searchMutation.isError || lookupMutation.isError) && (
          <p className={styles.error}>
            Не удалось выполнить поиск (проверь название или TMDB_API_KEY).
          </p>
        )}
        {searchEmpty && (
          <p
            className={styles.muted}
            style={{ marginTop: 12, marginBottom: 0 }}
          >
            Ничего не найдено — попробуй указать оригинальное/английское
            название или год.
          </p>
        )}
        {candidates.length > 0 && (
          <div className={styles.movieList} style={{ marginTop: 14 }}>
            {candidates.map((c) => (
              <div
                key={`${c.mediaType}-${c.tmdbId}`}
                className={styles.movieRow}
              >
                <div className={styles.movieInfo}>
                  {c.posterUrl ? (
                    <img src={c.posterUrl} alt="" className={styles.thumb} />
                  ) : (
                    <div className={styles.noThumb} />
                  )}
                  <div>
                    <strong>{c.title}</strong>
                    <div className={styles.muted} style={{ margin: 0 }}>
                      {c.originalTitle ? `${c.originalTitle} • ` : ''}
                      {c.year ?? '?'} •{' '}
                      {c.mediaType === 'tv' ? 'Сериал / дорама' : 'Фильм'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.btn}
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  disabled={lookupMutation.isPending}
                  onClick={() => selectCandidate(c)}
                >
                  Выбрать
                </button>
              </div>
            ))}
          </div>
        )}
        {searchEmpty && (
          <p
            className={styles.muted}
            style={{ marginTop: 12, marginBottom: 0 }}
          >
            Ничего не найдено — попробуй указать оригинальное/английское
            название или год.
          </p>
        )}
        {candidates.length > 0 && (
          <div className={styles.movieList} style={{ marginTop: 14 }}>
            {candidates.map((c) => (
              <div
                key={`${c.mediaType}-${c.tmdbId}`}
                className={styles.movieRow}
              >
                <div className={styles.movieInfo}>
                  {c.posterUrl ? (
                    <img src={c.posterUrl} alt="" className={styles.thumb} />
                  ) : (
                    <div className={styles.noThumb} />
                  )}
                  <div>
                    <strong>{c.title}</strong>
                    <div className={styles.muted} style={{ margin: 0 }}>
                      {c.originalTitle ? `${c.originalTitle} • ` : ''}
                      {c.year ?? '?'} •{' '}
                      {c.mediaType === 'tv' ? 'Сериал / дорама' : 'Фильм'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.btn}
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  disabled={lookupMutation.isPending}
                  onClick={() => selectCandidate(c)}
                >
                  Выбрать
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <form onSubmit={handleSave} className={styles.card}>
        <div className={styles.head} style={{ marginBottom: '12px' }}>
          <h2 className={styles.title} style={{ margin: 0 }}>
            {editingId
              ? '2. Редактировать фильм'
              : '2. Карточка фильма и твоя рецензия'}
          </h2>
          {editingId && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={cancelEdit}
            >
              Отмена
            </button>
          )}
        </div>

        {form.posterUrl && (
          <div className={styles.preview}>
            <img src={form.posterUrl} alt="" className={styles.poster} />
            <div>
              <strong>{form.titleRu || form.title}</strong>
              <p className={styles.muted} style={{ marginTop: 4 }}>
                {form.country ? `${form.country.nameRu} • ` : ''}
                {form.genres.map((g) => g.nameRu).join(', ')}
              </p>
            </div>
          </div>
        )}

        <div className={styles.grid}>
          <div className={styles.field}>
            <label>Title (EN) *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Название (RU) *</label>
            <input
              required
              value={form.titleRu}
              onChange={(e) => setForm({ ...form, titleRu: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Оригинальное название</label>
            <input
              value={form.originalTitle}
              onChange={(e) =>
                setForm({ ...form, originalTitle: e.target.value })
              }
            />
          </div>
          <div className={styles.field}>
            <label>Год</label>
            <input
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>IMDb рейтинг</label>
            <input
              type="number"
              step="0.1"
              value={form.imdbRating}
              onChange={(e) => setForm({ ...form, imdbRating: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Другой рейтинг ({form.otherRatingSource || 'TMDB'})</label>
            <input
              type="number"
              step="0.1"
              value={form.otherRating}
              onChange={(e) =>
                setForm({ ...form, otherRating: e.target.value })
              }
            />
          </div>
        </div>

        <div className={styles.field}>
          <label>Poster URL</label>
          <input
            value={form.posterUrl}
            onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
          />
        </div>

        <div className={styles.grid}>
          <div className={styles.field}>
            <label>Описание (EN)</label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className={styles.field}>
            <label>Описание (RU)</label>
            <textarea
              value={form.descriptionRu}
              onChange={(e) =>
                setForm({ ...form, descriptionRu: e.target.value })
              }
            />
          </div>
          <div className={styles.field}>
            <label>Твоя рецензия (EN)</label>
            <textarea
              value={form.review}
              onChange={(e) => setForm({ ...form, review: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Твоя рецензия (RU)</label>
            <textarea
              value={form.reviewRu}
              onChange={(e) => setForm({ ...form, reviewRu: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label>Разделы</label>
          <div className={styles.chips}>
            <label className={styles.chipLabel}>
              <input
                type="checkbox"
                checked={form.isNotForEveryone}
                onChange={(e) =>
                  setForm({ ...form, isNotForEveryone: e.target.checked })
                }
              />
              Кино не для всех
            </label>
            <label className={styles.chipLabel}>
              <input
                type="checkbox"
                checked={form.isWomensClub}
                onChange={(e) =>
                  setForm({ ...form, isWomensClub: e.target.checked })
                }
              />
              Женский клуб
            </label>
            <label className={styles.chipLabel}>
              <input
                type="checkbox"
                checked={form.isBestDramas}
                onChange={(e) =>
                  setForm({ ...form, isBestDramas: e.target.checked })
                }
              />
              Лучшие дорамы
            </label>
            <label className={styles.chipLabel}>
              <input
                type="checkbox"
                checked={form.genres.some((g) => g.slug === 'sci-fi')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    genres: e.target.checked
                      ? form.genres.some((g) => g.slug === 'sci-fi')
                        ? form.genres
                        : [...form.genres, SCI_FI_GENRE]
                      : form.genres.filter((g) => g.slug !== 'sci-fi'),
                  })
                }
              />
              Фантастика
            </label>
            <label className={styles.chipLabel}>
              <input
                type="checkbox"
                checked={form.isIt}
                onChange={(e) => setForm({ ...form, isIt: e.target.checked })}
              />
              IT
            </label>
          </div>
        </div>

        <div className={styles.field}>
          <span>Настроение</span>
          <div className={styles.chips}>
            <label className={styles.chipLabel}>
              <input
                type="radio"
                name="mood"
                checked={form.mood === ''}
                onChange={() => setForm({ ...form, mood: '' })}
              />
              Не указано
            </label>
            <label className={styles.chipLabel}>
              <input
                type="radio"
                name="mood"
                checked={form.mood === 'UPLIFTING'}
                onChange={() => setForm({ ...form, mood: 'UPLIFTING' })}
              />
              Светлое
            </label>
            <label className={styles.chipLabel}>
              <input
                type="radio"
                name="mood"
                checked={form.mood === 'HEAVY'}
                onChange={() => setForm({ ...form, mood: 'HEAVY' })}
              />
              Тяжёлое
            </label>
          </div>
        </div>

        {healings && healings.length > 0 && (
          <div className={styles.field}>
            <label>Для лечения (Лечебник)</label>
            <div className={styles.chips}>
              {healings.map((h) => (
                <label key={h.slug} className={styles.chipLabel}>
                  <input
                    type="checkbox"
                    checked={form.healingSlugs.includes(h.slug)}
                    onChange={() => toggleHealing(h.slug)}
                  />
                  {h.title}
                </label>
              ))}
            </div>
          </div>
        )}

        {saveError && (
          <p className={styles.error}>Ошибка при сохранении фильма.</p>
        )}
        {statusMessage && <p className={styles.success}>{statusMessage}</p>}

        <button type="submit" className={styles.btn} disabled={isSaving}>
          {isSaving
            ? 'Сохраняю…'
            : editingId
              ? 'Сохранить изменения'
              : 'Добавить фильм'}
        </button>
      </form>

      <section className={styles.card}>
        <h2 className={styles.title}>
          Фильмы в базе {movies ? `(${movies.length})` : ''}
        </h2>
        <div className={styles.field}>
          <input
            type="search"
            placeholder="Поиск фильма по названию, оригиналу или году…"
            value={movieSearch}
            onChange={(e) => setMovieSearch(e.target.value)}
          />
        </div>
        <div className={styles.movieList}>
          {filteredMovies?.length === 0 && (
            <p className={styles.muted}>Ничего не найдено.</p>
          )}
          {filteredMovies?.map((m) => (
            <div key={m.id} className={styles.movieRow}>
              <div className={styles.movieInfo}>
                {m.posterUrl ? (
                  <img src={m.posterUrl} alt="" className={styles.thumb} />
                ) : (
                  <div className={styles.noThumb} />
                )}
                <div>
                  <strong>{m.titleRu || m.title}</strong>
                  <div className={styles.muted} style={{ margin: 0 }}>
                    {m.title} {m.year ? `(${m.year})` : ''}
                    {m.imdbRating ? ` • IMDb ${m.imdbRating}` : ''}
                  </div>
                </div>
              </div>
              <div className={styles.row}>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary}`}
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  onClick={() => startEdit(m)}
                >
                  Редактировать
                </button>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnDanger}`}
                  disabled={deleteMutation.isPending}
                  onClick={() => {
                    if (window.confirm(`Удалить «${m.titleRu || m.title}»?`)) {
                      deleteMutation.mutate(m.id);
                    }
                  }}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
