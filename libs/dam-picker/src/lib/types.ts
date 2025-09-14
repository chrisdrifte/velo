export interface AssetDto {
  id: string;
  groupId: string;
  originalName: string;
  nameSlug: string;
  language: string;
  format: string;
  extension: string;
  sizeBytes: number;
  urls: {
    original: string;
  };
  createdAt: string;
}

export interface MediaPickerProps {
  damApiBaseUrl?: string;
  defaultLanguage?: string;
  allowMultiple?: boolean;
  onSelect(asset: AssetDto): void;
}

export interface ListAssetsResponse {
  items: AssetDto[];
  total: number;
  page: number;
  limit: number;
}