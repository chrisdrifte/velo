import { useMutation, useQueryClient } from '@tanstack/react-query';

import { renamePageMutationOptions } from './renamePageMutationOptions';

export const useRenamePageMutation = (pageId: string) => {
  const qc = useQueryClient();
  return useMutation(renamePageMutationOptions(qc, { pageId }));
};
