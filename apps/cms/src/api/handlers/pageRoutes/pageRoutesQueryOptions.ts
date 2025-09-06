import { pageRoutes } from './pageRoutes';
import { queryOptions } from '@tanstack/react-query';

export const pageRoutesQueryOptions = queryOptions({
  queryKey: ['page-routes', 'list'],
  queryFn: () => pageRoutes(),
});
