import { PlausibleRevenue } from './PlausibleRevenue';

type PlausibleProps = Record<
  string,
  string | number | boolean | null | undefined
>;

export interface PlausibleOptions {
  props?: PlausibleProps;
  revenue?: PlausibleRevenue;
  callback?: () => void;
  u?: string;
}
