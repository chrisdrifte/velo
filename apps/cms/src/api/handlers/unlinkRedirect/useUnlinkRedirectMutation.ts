import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unlinkRedirectMutationOptions } from './unlinkRedirectMutationOptions';

export const useUnlinkRedirectMutation = () => {
  const qc = useQueryClient();
  return useMutation(unlinkRedirectMutationOptions(qc));
};
