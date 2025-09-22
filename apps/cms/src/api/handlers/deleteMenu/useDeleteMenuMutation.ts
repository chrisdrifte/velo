import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteMenu } from './deleteMenu';
import { menuKey } from '../../helpers/menuKey';

export const useDeleteMenuMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menuKey() });
    },
  });
};