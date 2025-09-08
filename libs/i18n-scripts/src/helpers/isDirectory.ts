import fs from 'node:fs';

/** Asynchronously checks if a file path is a directory using fs.stat */
export const isDirectory = async (filePath: string) => {
  const stat = await fs.promises.stat(filePath);
  return stat.isDirectory();
};
