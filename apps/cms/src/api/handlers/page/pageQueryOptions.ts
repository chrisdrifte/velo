import { page } from './page';
import { pageKey } from '../../helpers/pageKey';
import { queryOptions } from '@tanstack/react-query';

export const pageQueryOptions = (params: { pageId: string }) =>
  queryOptions({
    queryKey: pageKey(params),
    queryFn: () => page(params),
  });
