import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteMenu } from './deleteMenu';

export const useDeleteMenuMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
    },
  });
};