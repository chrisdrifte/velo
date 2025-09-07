import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unlinkPageRouteMutationOptions } from './unlinkPageRouteMutationOptions';

export const useUnlinkPageRouteMutation = () => {
  const qc = useQueryClient();
  return useMutation(unlinkPageRouteMutationOptions(qc));
};
