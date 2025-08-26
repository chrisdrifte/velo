import { useMutation, useQueryClient } from '@tanstack/react-query';

import { savePageDataMutationOptions } from './savePageDataMutationOptions';

export const useSavePageDataMutation = (pageId: string) => {
  const qc = useQueryClient();
  return useMutation(savePageDataMutationOptions(qc, { pageId }));
};
