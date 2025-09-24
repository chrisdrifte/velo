import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMenuMutationOptions } from './updateMenuMutationOptions';

export function useUpdateMenuMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation(updateMenuMutationOptions(queryClient, id));
}