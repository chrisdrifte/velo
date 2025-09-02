import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { PageData } from '../page/PageData';
import { SavePageData } from './SavePageData';
import { pageKey } from '../../helpers/pageKey';
import { savePage } from './savePage';

export const savePageMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<PageData, Error, SavePageData, { previous?: PageData }>({
    mutationKey: [...pageKey(params), 'saveData'],
    mutationFn: (vars) => savePage({ pageId: params.pageId, data: vars.data }),

    // optimistic
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: pageKey(params) });

      const previous = queryClient.getQueryData<PageData>(pageKey(params));

      if (previous) {
        queryClient.setQueryData<PageData>(pageKey(params), {
          ...previous,
          data: vars.data,
        });
      }
      return { previous };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(pageKey(params), ctx.previous);
      }
    },

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey(params), data);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: pageKey(params) });
    },
  });
