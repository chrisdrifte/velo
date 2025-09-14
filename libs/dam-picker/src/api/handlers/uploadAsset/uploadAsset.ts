import { upload } from '../../client/upload';
import { AssetDto, AssetDtoSchema } from '../../../lib/AssetDto';

export interface UploadAssetParams {
  file: File;
  language: string;
  groupId?: string;
}

export const uploadAsset = async (params: UploadAssetParams): Promise<AssetDto> => {
  const formData = new FormData();
  formData.append('file', params.file);
  formData.append('language', params.language);
  
  if (params.groupId) {
    formData.append('groupId', params.groupId);
  }

  const response = await upload(formData);
  return AssetDtoSchema.parse(response);
};