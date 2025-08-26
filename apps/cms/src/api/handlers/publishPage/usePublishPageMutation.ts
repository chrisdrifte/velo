import { useMutation, useQueryClient } from '@tanstack/react-query';

import { publishPageMutationOptions } from './publishPageMutationOptions';

export const usePublishPageMutation = (pageId: string) => {
  const qc = useQueryClient();
  return useMutation(publishPageMutationOptions(qc, { pageId }));
};
