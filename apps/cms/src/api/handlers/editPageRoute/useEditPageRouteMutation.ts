import { useMutation, useQueryClient } from '@tanstack/react-query';

import { editPageRouteMutationOptions } from './editPageRouteMutationOptions';

export const useEditPageRouteMutation = () => {
  const qc = useQueryClient();
  return useMutation(editPageRouteMutationOptions(qc));
};
