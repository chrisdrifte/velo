import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { RemovePageRouteData } from './RemovePageRouteData';
import { RemovePageRouteResponseData } from './RemovePageRouteResponseData';
import { pageRouteKey } from '../../helpers/pageRouteKey';
import { redirectKey } from '../../helpers/redirectKey';
import { removePageRoute } from './removePageRoute';

export const removePageRouteMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<RemovePageRouteResponseData, Error, RemovePageRouteData>({
    mutationKey: [...pageRouteKey(), 'remove'],
    mutationFn: removePageRoute,

    onSuccess: (data) => {
      queryClient.setQueryData(redirectKey({ redirectId: data.id }), data);
    },

    onSettled: (data) => {
      if (!data?.id) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: [...pageRouteKey(), 'list'] });
      queryClient.invalidateQueries({ queryKey: [...redirectKey(), 'list'] });
    },
  });
