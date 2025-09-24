import { useMutation, useQueryClient } from '@tanstack/react-query';
import { publishMenu } from './publishMenu';
import { getMenuQueryOptions } from '../getMenu/getMenuQueryOptions';
import { listMenusQueryOptions } from '../listMenus/listMenusQueryOptions';

export const usePublishMenuMutation = (menuId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => publishMenu(menuId),
    onSuccess: () => {
      queryClient.invalidateQueries(getMenuQueryOptions(menuId));
      queryClient.invalidateQueries(listMenusQueryOptions());
    },
  });
};