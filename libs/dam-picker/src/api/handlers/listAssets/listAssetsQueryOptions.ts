import { queryOptions } from '@tanstack/react-query';
import { assetsKey } from '../../helpers/assetsKey';
import { listAssets, ListAssetsParams } from './listAssets';

export const listAssetsQueryOptions = (params: ListAssetsParams = {}) =>
  queryOptions({
    queryKey: assetsKey(params),
    queryFn: () => listAssets(params),
  });