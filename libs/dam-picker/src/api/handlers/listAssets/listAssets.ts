import { ListAssetsResponseData } from '../../../lib/ListAssetsResponseData';
import { ListAssetsResponseSchema } from '../../../lib/ListAssetsResponseSchema';
import { get } from '../../client/get';

export interface ListAssetsParams {
  page?: number;
  limit?: number;
  groupId?: string;
  language?: string;
  q?: string;
}

export const listAssets = async (
  params: ListAssetsParams = {},
): Promise<ListAssetsResponseData> => {
  const searchParams = new URLSearchParams();

  if (params.page) {
    searchParams.set('page', String(params.page));
  }
  if (params.limit) {
    searchParams.set('limit', String(params.limit));
  }
  if (params.groupId) {
    searchParams.set('groupId', params.groupId);
  }
  if (params.language) {
    searchParams.set('language', params.language);
  }
  if (params.q) {
    searchParams.set('q', params.q);
  }

  const query = searchParams.toString();
  const path = query ? `/assets?${query}` : '/assets';

  const response = await get(path);
  return ListAssetsResponseSchema.parse(response);
};
