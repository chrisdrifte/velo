import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMenuMutationOptions } from './createMenuMutationOptions';

export function useCreateMenuMutation() {
  const queryClient = useQueryClient();
  return useMutation(createMenuMutationOptions(queryClient));
}