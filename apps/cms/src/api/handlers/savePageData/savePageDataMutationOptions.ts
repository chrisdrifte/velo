import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { PageSchema } from '../page/PageSchema';
import { SavePageDataSchema } from './SavePageDataSchema';
import { pageKey } from '../../helpers/pageKey';
import { savePageData } from './savePageData';

export const savePageDataMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<
    PageSchema,
    Error,
    SavePageDataSchema,
    { previous?: PageSchema }
  >({
    mutationKey: [...pageKey(params), 'saveData'],
    mutationFn: (vars) =>
      savePageData({ pageId: params.pageId, data: vars.data }),

    // optimistic
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: pageKey(params) });

      const previous = queryClient.getQueryData<PageSchema>(pageKey(params));

      if (previous) {
        queryClient.setQueryData<PageSchema>(pageKey(params), {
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
