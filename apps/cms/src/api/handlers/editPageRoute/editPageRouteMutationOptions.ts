import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { EditPageRouteData } from './EditPageRouteData';
import { EditPageRouteResponseData } from './EditPageRouteResponseData';
import { editPageRoute } from './editPageRoute';
import { pageRouteKey } from '../../helpers/pageRouteKey';

export const editPageRouteMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<EditPageRouteResponseData, Error, EditPageRouteData>({
    mutationKey: [...pageRouteKey(), 'edit'],
    mutationFn: editPageRoute,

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
