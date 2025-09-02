import { useMutation, useQueryClient } from '@tanstack/react-query';

import { savePageMutationOptions } from './savePageMutationOptions';

export const useSavePageMutation = (pageId: string) => {
  const qc = useQueryClient();
  return useMutation(savePageMutationOptions(qc, { pageId }));
};
