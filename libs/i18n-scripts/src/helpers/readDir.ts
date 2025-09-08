import path from 'node:path';
import fs from 'node:fs';

/** Reads a directory and returns an array of full paths for all entries */
export const readDir = async (dir: string) => {
  const files: string[] = [];

  const subdirs = await fs.promises.readdir(dir);
  for (const subdir of subdirs) {
    files.push(path.join(dir, subdir));
  }

  return files;
};
