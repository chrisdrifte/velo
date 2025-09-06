import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { UnlinkPageRouteData } from './UnlinkPageRouteData';
import { UnlinkPageRouteResponseData } from './UnlinkPageRouteResponseData';
import { pageRouteKey } from '../../helpers/pageRouteKey';
import { redirectKey } from '../../helpers/redirectKey';
import { unlinkPageRoute } from './unlinkPageRoute';

export const unlinkPageRouteMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<UnlinkPageRouteResponseData, Error, UnlinkPageRouteData>({
    mutationKey: [...pageRouteKey(), 'remove'],
    mutationFn: unlinkPageRoute,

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
