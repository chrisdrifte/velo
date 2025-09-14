import { QueryClient, mutationOptions } from '@tanstack/react-query';
import { uploadAsset, UploadAssetParams } from './uploadAsset';
import { AssetData } from '../../../lib/AssetData';
import { assetsKey } from '../../helpers/assetsKey';

export const uploadAssetMutationOptions = (queryClient: QueryClient) =>
  mutationOptions<AssetData, Error, UploadAssetParams>({
    mutationKey: [...assetsKey(), 'upload'],
    mutationFn: uploadAsset,

    onSuccess: () => {
      // Invalidate list queries to refresh the assets grid
      queryClient.invalidateQueries({ queryKey: assetsKey() });
    },
  });