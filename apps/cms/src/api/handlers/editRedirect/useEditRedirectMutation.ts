import { useMutation, useQueryClient } from '@tanstack/react-query';

import { editRedirectMutationOptions } from './editRedirectMutationOptions';

export const useEditRedirectMutation = () => {
  const qc = useQueryClient();
  return useMutation(editRedirectMutationOptions(qc));
};
