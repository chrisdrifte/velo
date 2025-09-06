import { pageRouteKey } from '../../helpers/pageRouteKey';
import { pageRoutes } from './pageRoutes';
import { queryOptions } from '@tanstack/react-query';

export const pageRoutesQueryOptions = queryOptions({
  queryKey: [...pageRouteKey(), 'list'],
  queryFn: () => pageRoutes(),
});
