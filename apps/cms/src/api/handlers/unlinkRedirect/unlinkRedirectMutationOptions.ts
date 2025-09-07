import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { UnlinkRedirectData } from './UnlinkRedirectData';
import { UnlinkRedirectResponseData } from './UnlinkRedirectResponseData';
import { pageKey } from '../../helpers/pageKey';
import { pageRouteKey } from '../../helpers/pageRouteKey';
import { redirectKey } from '../../helpers/redirectKey';
import { unlinkRedirect } from './unlinkRedirect';

export const unlinkRedirectMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<UnlinkRedirectResponseData, Error, UnlinkRedirectData>({
    mutationKey: [...redirectKey(), 'remove'],
    mutationFn: unlinkRedirect,

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey({ pageId: data.id }), data);
    },

    onSettled: (data) => {
      if (!data?.id) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: [...redirectKey(), 'list'] });
      queryClient.invalidateQueries({ queryKey: [...pageRouteKey(), 'list'] });
    },
  });
