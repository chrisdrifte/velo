import { NotFoundError } from '../errors/NotFoundError';
import axios from 'axios';
import { queryOptions } from '@tanstack/react-query';

export type PageRoute = {
  id: string;
  language: string;
  path: string;
  pageId: string;
};

const cmsApiUrl = import.meta.env.VITE_CMS_API_URL!;
const pageRoutesUrl = new URL('page-routes', cmsApiUrl).toString();

export const fetchPageRoutes = async () => {
  return axios.get<Array<PageRoute>>(pageRoutesUrl);
};

export const fetchPageRoute = async (pageRouteId: string) => {
  const pageRouteUrl = new URL(pageRouteId, pageRoutesUrl).toString();

  const pageRoute = await axios
    .get<PageRoute>(pageRouteUrl)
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
