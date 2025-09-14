import { queryOptions } from '@tanstack/react-query';
import { listAssets, ListAssetsParams } from './listAssets';

const assetKey = (params: ListAssetsParams = {}) => ['assets', 'list', params] as const;

export const listAssetsQueryOptions = (params: ListAssetsParams = {}) =>
  queryOptions({
    queryKey: assetKey(params),
    queryFn: () => listAssets(params),
  });