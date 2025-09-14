import { upload } from '../../client/upload';
import { AssetData } from '../../../lib/AssetData';
import { AssetSchema } from '../../../lib/AssetSchema';

export interface UploadAssetParams {
  file: File;
  language: string;
  groupId?: string;
}

export const uploadAsset = async (params: UploadAssetParams): Promise<AssetData> => {
  const formData = new FormData();
  formData.append('file', params.file);
  formData.append('language', params.language);
  
  if (params.groupId) {
    formData.append('groupId', params.groupId);
  }

  const response = await upload(formData);
  return AssetSchema.parse(response);
};