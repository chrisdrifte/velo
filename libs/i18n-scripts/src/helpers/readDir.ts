import path from 'node:path';
import fs from 'node:fs';

export const readDir = async (dir: string) => {
  const files: string[] = [];

  const subdirs = await fs.promises.readdir(dir);
  for (const subdir of subdirs) {
    files.push(path.join(dir, subdir));
  }

  return files;
};
