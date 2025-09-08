import path from 'node:path';

/** Checks if a file or directory path refers to a hidden item (starts with dot) */
export function isHidden(target: string) {
  const basename = path.basename(target);
  return basename.startsWith('.');
}
