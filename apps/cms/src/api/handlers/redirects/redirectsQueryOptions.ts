import { queryOptions } from '@tanstack/react-query';
import { redirectKey } from '../../helpers/redirectKey';
import { redirects } from './redirects';

export const redirectsQueryOptions = queryOptions({
  queryKey: [...redirectKey(), 'list'],
  queryFn: () => redirects(),
});
