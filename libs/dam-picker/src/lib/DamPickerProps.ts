import { AssetData } from './AssetData';

export interface DamPickerProps {
  onSelect(asset: AssetData): void;
}