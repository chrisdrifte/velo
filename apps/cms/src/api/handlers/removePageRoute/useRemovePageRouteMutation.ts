import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removePageRouteMutationOptions } from './removePageRouteMutationOptions';

export const useRemovePageRouteMutation = () => {
  const qc = useQueryClient();
  return useMutation(removePageRouteMutationOptions(qc));
};
