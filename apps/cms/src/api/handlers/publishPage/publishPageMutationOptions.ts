import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { PublishPageResponseSchema } from './PublishPageResponseSchema';
import { pageKey } from '../../helpers/pageKey';
import { publishPage } from './publishPage';

export const publishPageMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<PublishPageResponseSchema, Error>({
    mutationKey: [...pageKey(params), 'publish'],
    mutationFn: () => publishPage({ pageId: params.pageId }),

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey(params), data);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: pageKey(params) });
    },
  });
