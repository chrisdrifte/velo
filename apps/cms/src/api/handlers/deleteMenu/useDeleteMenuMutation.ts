import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteMenu } from './deleteMenu';
import { listMenusQueryOptions } from '../listMenus/listMenusQueryOptions';

export const useDeleteMenuMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteMenu,
    onSuccess: () => {
      queryClient.invalidateQueries(listMenusQueryOptions());
    },
  });
};