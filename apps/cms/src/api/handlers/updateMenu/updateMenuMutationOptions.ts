import { QueryClient, mutationOptions } from '@tanstack/react-query';

import { UpdateMenuData } from './UpdateMenuData';
import { UpdateMenuResponseData } from './UpdateMenuResponseData';
import { updateMenu } from './updateMenu';
import { menuKey } from '../../helpers/menuKey';

export const updateMenuMutationOptions = (queryClient: QueryClient, id: string) =>
  mutationOptions<UpdateMenuResponseData, Error, UpdateMenuData>({
    mutationKey: [...menuKey({ menuId: id }), 'update'],
    mutationFn: (data) => updateMenu(id, data),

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