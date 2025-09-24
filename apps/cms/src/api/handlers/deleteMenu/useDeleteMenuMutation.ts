import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteMenuMutationOptions } from './deleteMenuMutationOptions';

export function useDeleteMenuMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation(deleteMenuMutationOptions(queryClient, id));
}