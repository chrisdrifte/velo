import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createPageRouteMutationOptions } from './createPageRouteMutationOptions';

export const useCreatePageRouteMutation = () => {
  const qc = useQueryClient();
  return useMutation(createPageRouteMutationOptions(qc));
};
