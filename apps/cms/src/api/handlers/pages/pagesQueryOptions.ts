import { pageKey } from '../../helpers/pageKey';
import { pages } from './pages';
import { queryOptions } from '@tanstack/react-query';

export const pagesQueryOptions = queryOptions({
  queryKey: [...pageKey(), 'list'],
  queryFn: () => pages(),
});
