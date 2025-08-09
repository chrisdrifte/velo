import path from 'node:path';

export function isHidden(target: string) {
  const basename = path.basename(target);
  return basename.startsWith('.');
}
