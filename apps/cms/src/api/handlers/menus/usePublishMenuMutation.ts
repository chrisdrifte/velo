import { useMutation, useQueryClient } from '@tanstack/react-query';
import { publishMenu } from './publishMenu';

export const usePublishMenuMutation = (id: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => publishMenu(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', id] });
    },
  });
};