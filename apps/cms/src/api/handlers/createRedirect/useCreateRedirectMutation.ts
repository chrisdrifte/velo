import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createRedirectMutationOptions } from './createRedirectMutationOptions';

export const useCreateRedirectMutation = () => {
  const qc = useQueryClient();
  return useMutation(createRedirectMutationOptions(qc));
};
