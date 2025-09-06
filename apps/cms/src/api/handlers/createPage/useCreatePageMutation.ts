import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createPageMutationOptions } from './createPageMutationOptions';

export const useCreatePageMutation = () => {
  const qc = useQueryClient();
  return useMutation(createPageMutationOptions(qc));
};
