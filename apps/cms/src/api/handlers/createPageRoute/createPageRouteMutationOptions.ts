import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { CreatePageRouteData } from './CreatePageRouteData';
import { CreatePageRouteResponseData } from './CreatePageRouteResponseData';
import { createPageRoute } from './createPageRoute';
import { pageRouteKey } from '../../helpers/pageRouteKey';

export const createPageRouteMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<CreatePageRouteResponseData, Error, CreatePageRouteData>({
    mutationKey: [...pageRouteKey(), 'create'],
    mutationFn: createPageRoute,

    onSuccess: (data) => {
      queryClient.setQueryData(pageRouteKey({ pageRouteId: data.id }), data);
    },

    onSettled: (data) => {
      if (!data?.id) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: [...pageRouteKey(), 'list'] });
    },
  });
