import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadAssetMutationOptions } from './uploadAssetMutationOptions';

export const useUploadAssetMutation = () => {
  const qc = useQueryClient();
  return useMutation(uploadAssetMutationOptions(qc));
};