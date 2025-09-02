import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { PublishPageResponseData } from './PublishPageResponseData';
import { pageKey } from '../../helpers/pageKey';
import { publishPage } from './publishPage';

export const publishPageMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<PublishPageResponseData, Error>({
    mutationKey: [...pageKey(params), 'publish'],
    mutationFn: () => publishPage({ pageId: params.pageId }),

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey(params), data);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: pageKey(params) });
    },
  });
