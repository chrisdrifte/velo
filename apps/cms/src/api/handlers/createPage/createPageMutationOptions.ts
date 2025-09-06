import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { CreatePageResponseData } from './CreatePageResponseData';
import { createPage } from './createPage';
import { pageKey } from '../../helpers/pageKey';

export const createPageMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<CreatePageResponseData, Error, { name: string }>({
    mutationKey: [...pageKey(), 'create'],
    mutationFn: (data) => createPage({ name: data.name }),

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
