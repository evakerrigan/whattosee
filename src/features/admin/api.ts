import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { MovieMood } from '@/types/movie';
import { movieKeys } from '@/features/movies/api/get-movies';
import { healingKeys } from '@/features/healing/api/get-healings';

export interface AdminSession {
  configured: boolean;
  authenticated: boolean;
}

export interface AdminGenreInput {
  slug: string;
  name: string;
  nameRu: string;
}

export interface AdminCountryInput {
  slug: string;
  name: string;
  nameRu: string;
}

export interface SearchCandidate {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  originalTitle: string | null;
  year: number | null;
  posterUrl: string | null;
  overview: string | null;
}

export interface LookupResult {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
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
  genres: AdminGenreInput[];
  country: AdminCountryInput | null;
}

export interface CreateMoviePayload {
  title: string;
  titleRu: string;
  originalTitle?: string | null;
  year?: number | null;
  posterUrl?: string | null;
  mood?: MovieMood | null;
  imdbRating?: number | null;
  otherRating?: number | null;
  otherRatingSource?: string | null;
  description: string;
  descriptionRu: string;
  review: string;
  reviewRu: string;
  country?: AdminCountryInput | null;
  genres: AdminGenreInput[];
  healingSlugs: string[];
  isWomensClub: boolean;
  isBestDramas: boolean;
  isNotForEveryone: boolean;
  isIt: boolean;
}

export interface AdminMovieItem {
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
  country: AdminCountryInput | null;
  genres: AdminGenreInput[];
  healings: { slug: string }[];
}

export const adminKeys = {
  session: ['admin', 'session'] as const,
  movies: ['admin', 'movies'] as const,
};

export const useAdminSession = () =>
  useQuery({
    queryKey: adminKeys.session,
    queryFn: async (): Promise<AdminSession> => {
      const { data } = await apiClient.get<AdminSession>('/admin/me');
      return data;
    },
  });

export const useAdminLogin = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (password: string) => {
      await apiClient.post('/admin/login', { password });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.session });
    },
  });
};

export const useAdminLogout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/admin/logout');
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.session });
      qc.removeQueries({ queryKey: adminKeys.movies });
    },
  });
};

export const useAdminSearch = () =>
  useMutation({
    mutationFn: async (payload: { query: string; year?: number }) => {
      const { data } = await apiClient.post<{ results: SearchCandidate[] }>(
        '/admin/search',
        payload
      );
      return data.results;
    },
  });

export const useAdminLookup = () =>
  useMutation({
    mutationFn: async (payload: {
      query?: string;
      year?: number;
      tmdbId?: number;
      mediaType?: 'movie' | 'tv';
    }) => {
      const { data } = await apiClient.post<LookupResult>(
        '/admin/lookup',
        payload
      );
      return data;
    },
  });

export const useAdminMovies = (enabled: boolean) =>
  useQuery({
    queryKey: adminKeys.movies,
    enabled,
    queryFn: async (): Promise<AdminMovieItem[]> => {
      const { data } = await apiClient.get<AdminMovieItem[]>('/admin/movies');
      return data;
    },
  });

export const useAdminCreateMovie = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateMoviePayload) => {
      const { data } = await apiClient.post('/admin/movies', payload);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.movies });
      qc.invalidateQueries({ queryKey: movieKeys.all });
      qc.invalidateQueries({ queryKey: healingKeys.all });
    },
  });
};

export const useAdminDeleteMovie = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/admin/movies/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.movies });
      qc.invalidateQueries({ queryKey: movieKeys.all });
      qc.invalidateQueries({ queryKey: healingKeys.all });
    },
  });
};

export const useAdminUpdateMovie = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateMoviePayload>;
    }) => {
      const { data } = await apiClient.patch(`/admin/movies/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.movies });
      qc.invalidateQueries({ queryKey: movieKeys.all });
      qc.invalidateQueries({ queryKey: healingKeys.all });
    },
  });
};

export const useAdminToggleWomensClub = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      isWomensClub,
    }: {
      id: string;
      isWomensClub: boolean;
    }) => {
      await apiClient.patch(`/admin/movies/${id}`, { isWomensClub });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.movies });
      qc.invalidateQueries({ queryKey: movieKeys.all });
    },
  });
};
