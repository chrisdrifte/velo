import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { EditRedirectData } from './EditRedirectData';
import { EditRedirectResponseData } from './EditRedirectResponseData';
import { editRedirect } from './editRedirect';
import { redirectKey } from '../../helpers/redirectKey';

export const editRedirectMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<EditRedirectResponseData, Error, EditRedirectData>({
    mutationKey: [...redirectKey(), 'edit'],
    mutationFn: editRedirect,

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
