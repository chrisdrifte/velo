import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { PageData } from '../page/PageData';
import { RenamePageData } from './RenamePageData';
import { pageKey } from '../../helpers/pageKey';
import { renamePage } from './renamePage';

export const renamePageMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<PageData, Error, RenamePageData, { previous?: PageData }>({
    mutationKey: [...pageKey(params), 'rename'],
    mutationFn: (vars) =>
      renamePage({ pageId: params.pageId, name: vars.name }),

    // optimistic
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: pageKey(params) });

      const previous = queryClient.getQueryData<PageData>(pageKey(params));

      if (previous) {
        queryClient.setQueryData<PageData>(pageKey(params), {
          ...previous,
          name: vars.name,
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
      queryClient.invalidateQueries({ queryKey: pageKey() });
      queryClient.invalidateQueries({ queryKey: pageKey(params) });
    },
  });
