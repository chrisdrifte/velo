import { QueryClient, mutationOptions } from '@tanstack/react-query';
import { uploadAsset, UploadAssetParams } from './uploadAsset';
import { AssetDto } from '../../../lib/AssetDto';

export const uploadAssetMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<AssetDto, Error, UploadAssetParams>({
    mutationKey: ['assets', 'upload'],
    mutationFn: uploadAsset,

    onSuccess: () => {
      // Invalidate list queries to refresh the assets grid
      queryClient.invalidateQueries({ queryKey: ['assets', 'list'] });
    },
  });