import { AssetData } from './AssetData';

export interface MediaPickerProps {
  damApiBaseUrl?: string;
  defaultLanguage?: string;
  allowMultiple?: boolean;
  onSelect(asset: AssetData): void;
}