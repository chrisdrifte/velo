import { queryOptions } from '@tanstack/react-query';
import { redirects } from './redirects';

export const redirectsQueryOptions = queryOptions({
  queryKey: ['redirects'],
  queryFn: () => redirects(),
});
