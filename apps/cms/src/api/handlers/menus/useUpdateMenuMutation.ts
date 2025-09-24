import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMenu } from './updateMenu';

export const useUpdateMenuMutation = (id: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
      queryClient.invalidateQueries({ queryKey: ['menu', id] });
    },
  });
};