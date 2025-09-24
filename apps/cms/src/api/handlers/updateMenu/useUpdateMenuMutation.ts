import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMenu } from './updateMenu';
import { getMenuQueryOptions } from '../getMenu/getMenuQueryOptions';
import { listMenusQueryOptions } from '../listMenus/listMenusQueryOptions';

export const useUpdateMenuMutation = (menuId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Parameters<typeof updateMenu>[1]) => updateMenu(menuId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(getMenuQueryOptions(menuId));
      queryClient.invalidateQueries(listMenusQueryOptions());
    },
  });
};