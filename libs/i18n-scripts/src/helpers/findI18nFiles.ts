import { isHidden } from './isHidden.js';
import { isDirectory } from './isDirectory.js';
import { readDir } from './readDir.js';
import { isI18nFile } from './isI18nFile.js';

export async function findI18nFiles(target: string, files: string[] = []) {
  if (isHidden(target)) {
    return files;
  }

  if (await isDirectory(target)) {
    const subfiles = await readDir(target);

    for (const subfile of subfiles) {
      await findI18nFiles(subfile, files);
    }

    return files;
  }

  if (isI18nFile(target)) {
    files.push(target);
  }

  return files;
}
