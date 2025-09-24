import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { CreateMenuData } from './CreateMenuData';
import { CreateMenuResponseData } from './CreateMenuResponseData';
import { createMenu } from './createMenu';
import { menuKey } from '../../helpers/menuKey';

export const createMenuMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<CreateMenuResponseData, Error, CreateMenuData>({
    mutationKey: [...menuKey(), 'create'],
    mutationFn: createMenu,

    onSuccess: (data) => {
      queryClient.setQueryData(menuKey({ menuId: data.id }), data);
    },

    onSettled: (data) => {
      if (!data?.id) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: [...menuKey(), 'list'] });
    },
  });