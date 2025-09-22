import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMenu, UpdateMenuData } from './updateMenu';
import { menuKey } from '../../helpers/menuKey';

export const useUpdateMenuMutation = (menuId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateMenuData) => updateMenu(menuId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menuKey() });
      queryClient.invalidateQueries({ queryKey: menuKey(menuId) });
    },
  });
};