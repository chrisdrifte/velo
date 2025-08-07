import { Dict } from './Dict';
import { DictLoader } from './DictLoader';

export type DictProps<T extends Dict<string[]>> = {
  dictLoader?: DictLoader<T>;
};
