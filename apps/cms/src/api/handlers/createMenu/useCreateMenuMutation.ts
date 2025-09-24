import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMenu } from './createMenu';
import { listMenusQueryOptions } from '../listMenus/listMenusQueryOptions';

export const useCreateMenuMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createMenu,
    onSuccess: () => {
      queryClient.invalidateQueries(listMenusQueryOptions());
    },
  });
};