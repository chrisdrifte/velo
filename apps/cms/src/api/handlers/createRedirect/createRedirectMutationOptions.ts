import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { CreateRedirectBody } from './CreateRedirectBody';
import { CreateRedirectResponseData } from './CreateRedirectResponseData';
import { createRedirect } from './createRedirect';
import { redirectKey } from '../../helpers/redirectKey';

export const createRedirectMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<CreateRedirectResponseData, Error, CreateRedirectBody>({
    mutationKey: [...redirectKey(), 'create'],
    mutationFn: createRedirect,

    onSuccess: (data) => {
      queryClient.setQueryData(redirectKey({ redirectId: data.id }), data);
    },

    onSettled: (data) => {
      if (!data?.id) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: [...redirectKey(), 'list'] });
    },
  });
