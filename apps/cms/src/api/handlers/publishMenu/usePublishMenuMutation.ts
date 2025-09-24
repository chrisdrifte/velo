import { useMutation, useQueryClient } from '@tanstack/react-query';
import { publishMenuMutationOptions } from './publishMenuMutationOptions';

export function usePublishMenuMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation(publishMenuMutationOptions(queryClient, id));
}