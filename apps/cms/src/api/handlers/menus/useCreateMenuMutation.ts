import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMenu } from './createMenu';

export const useCreateMenuMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
    },
  });
};