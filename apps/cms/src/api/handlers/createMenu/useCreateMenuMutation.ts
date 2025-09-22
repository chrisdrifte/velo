import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMenu } from './createMenu';
import { menuKey } from '../../helpers/menuKey';

export const useCreateMenuMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menuKey() });
    },
  });
};