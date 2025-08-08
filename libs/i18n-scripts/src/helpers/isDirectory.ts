import fs from 'node:fs';

export const isDirectory = async (filePath: string) => {
  const stat = await fs.promises.stat(filePath);
  return stat.isDirectory();
};
