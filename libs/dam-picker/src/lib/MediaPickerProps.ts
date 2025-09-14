import { AssetDto } from './AssetDto';

export interface MediaPickerProps {
  damApiBaseUrl?: string;
  defaultLanguage?: string;
  allowMultiple?: boolean;
  onSelect(asset: AssetDto): void;
}