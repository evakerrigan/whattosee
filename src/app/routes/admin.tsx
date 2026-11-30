import { useState, type FormEvent } from 'react';
import { useHealings } from '@/features/healing';
import {
  useAdminCreateMovie,
  useAdminDeleteMovie,
  useAdminLogin,
  useAdminLogout,
  useAdminLookup,
  useAdminMovies,
  useAdminSession,
  type AdminCountryInput,
  type AdminGenreInput,
} from '@/features/admin/api';
import styles from './admin.module.scss';

interface MovieFormState {
  title: string;
  titleRu: string;
  originalTitle: string;
  year: string;
  posterUrl: string;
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
}

const emptyForm: MovieFormState = {
  title: '',
  titleRu: '',
  originalTitle: '',
  year: '',
  posterUrl: '',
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
};

export const AdminRoute = () => {
  const { data: session, isLoading: sessionLoading } = useAdminSession();
  const loginMutation = useAdminLogin();
  const logoutMutation = useAdminLogout();
  const lookupMutation = useAdminLookup();
  const createMutation = useAdminCreateMovie();
  const deleteMutation = useAdminDeleteMovie();

  const isAuthenticated = Boolean(session?.authenticated);
  const { data: movies } = useAdminMovies(isAuthenticated);
  const { data: healings } = useHealings();

  const [password, setPassword] = useState('');
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupYear, setLookupYear] = useState('');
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

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!lookupQuery.trim()) return;

    const parsedYear = lookupYear.trim()
      ? Number(lookupYear.trim())
      : undefined;
    const meta = await lookupMutation.mutateAsync({
      query: lookupQuery.trim(),
      ...(parsedYear && Number.isFinite(parsedYear)
        ? { year: parsedYear }
        : {}),
    });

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

  const toggleHealing = (slug: string) => {
    setForm((prev) => ({
      ...prev,
      healingSlugs: prev.healingSlugs.includes(slug)
        ? prev.healingSlugs.filter((s) => s !== slug)
        : [...prev.healingSlugs, slug],
    }));
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    await createMutation.mutateAsync({
      title: form.title.trim(),
      titleRu: form.titleRu.trim() || form.title.trim(),
      originalTitle: form.originalTitle.trim() || null,
      year: form.year.trim() ? Number(form.year.trim()) : null,
      posterUrl: form.posterUrl.trim() || null,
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
    });

    setForm(emptyForm);
    setLookupQuery('');
    setLookupYear('');
    setStatusMessage('Фильм добавлен в каталог.');
  };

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
            disabled={lookupMutation.isPending}
          >
            {lookupMutation.isPending ? 'Ищу…' : 'Найти'}
          </button>
        </form>
        {lookupMutation.isError && (
          <p className={styles.error}>
            Не удалось найти фильм (проверь название или TMDB_API_KEY).
          </p>
        )}
      </section>

      <form onSubmit={handleCreate} className={styles.card}>
        <h2 className={styles.title}>2. Карточка фильма и твоя рецензия</h2>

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

        {healings && healings.length > 0 && (
          <div className={styles.field}>
            <label>Категории «Лечебника»</label>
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

        {createMutation.isError && (
          <p className={styles.error}>Ошибка при сохранении фильма.</p>
        )}
        {statusMessage && <p className={styles.success}>{statusMessage}</p>}

        <button
          type="submit"
          className={styles.btn}
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? 'Сохраняю…' : 'Добавить фильм'}
        </button>
      </form>

      <section className={styles.card}>
        <h2 className={styles.title}>
          Фильмы в базе {movies ? `(${movies.length})` : ''}
        </h2>
        <div className={styles.movieList}>
          {movies?.map((m) => (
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
          ))}
        </div>
      </section>
    </div>
  );
};
