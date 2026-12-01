import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layouts/app-layout';
import { HomeRoute } from './routes/home';
import { MoviesRoute } from './routes/movies';
import { MovieRoute } from './routes/movie';
import { HealingRoute } from './routes/healing';
import { HealingDetailRoute } from './routes/healing-detail';
import { WomensClubRoute } from './routes/womens-club';
import { BestDramasRoute } from './routes/best-dramas';
import { NotForEveryoneRoute } from './routes/not-for-everyone';
import { ItRoute } from './routes/it';
import { AdminRoute } from './routes/admin';
import { NotFoundRoute } from './routes/not-found';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomeRoute /> },
      { path: 'movies', element: <MoviesRoute /> },
      { path: 'movies/:id', element: <MovieRoute /> },
      { path: 'healing', element: <HealingRoute /> },
      { path: 'healing/:slug', element: <HealingDetailRoute /> },
      { path: 'womens-club', element: <WomensClubRoute /> },
      { path: 'best-dramas', element: <BestDramasRoute /> },
      { path: 'not-for-everyone', element: <NotForEveryoneRoute /> },
      { path: 'it', element: <ItRoute /> },
      { path: 'admin', element: <AdminRoute /> },
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
]);
