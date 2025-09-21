import { queryOptions } from '@tanstack/react-query';
import { assetsKey } from '../../helpers/assetsKey';
import { listAssets, ListAssetsParams } from './listAssets';

export const listAssetsQueryOptions = (params: ListAssetsParams = {}) => {
  const { groupId, language, ...listParams } = params;
  return queryOptions({
    queryKey: [...assetsKey({ groupId, language }), 'list', listParams],
    queryFn: () => listAssets(params),
  });
};