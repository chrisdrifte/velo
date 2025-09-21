import { useQuery } from '@tanstack/react-query';
import { listAssetsQueryOptions } from './listAssetsQueryOptions';
import { ListAssetsParams } from './listAssets';

export const useListAssetsQuery = (params: ListAssetsParams = {}) => {
  return useQuery(listAssetsQueryOptions(params));
};