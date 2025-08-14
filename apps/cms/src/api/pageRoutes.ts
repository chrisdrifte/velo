import { NotFoundError } from '../errors/NotFoundError';
import axios from 'axios';
import { queryOptions } from '@tanstack/react-query';

export type PageRoute = {
  id: string;
  language: string;
  path: string;
  pageId: string;
};

export const fetchPageRoutes = async () => {
  return axios.get<Array<PageRoute>>(
    'http://dev.shopvelo.io:3000/cms-api/page-routes'
  );
};

export const fetchPageRoute = async (pageRouteId: string) => {
  const pageRoute = await axios
    .get<PageRoute>(
      `http://dev.shopvelo.io:3000/cms-api/page-routes/${pageRouteId}`
    )
    .then((r) => r.data);

  if (!pageRoute) {
    throw new NotFoundError();
  }

  return pageRoute;
};

export const pageRouteQueryOptions = (pageRouteId: string) =>
  queryOptions({
    queryKey: ['page-routes', { pageRouteId }],
    queryFn: () => fetchPageRoute(pageRouteId),
  });

export const pageRoutesQueryOptions = queryOptions({
  queryKey: ['page-routes'],
  queryFn: () => fetchPageRoutes(),
});
