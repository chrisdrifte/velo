import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { CreatePageData } from './CreatePageData';
import { CreatePageResponseData } from './CreatePageResponseData';
import { createPage } from './createPage';
import { pageKey } from '../../helpers/pageKey';

export const createPageMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<CreatePageResponseData, Error, CreatePageData>({
    mutationKey: [...pageKey(), 'create'],
    mutationFn: createPage,

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey({ pageId: data.id }), data);
    },

    onSettled: (data) => {
      if (!data?.id) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: [...pageKey(), 'list'] });
    },
  });
