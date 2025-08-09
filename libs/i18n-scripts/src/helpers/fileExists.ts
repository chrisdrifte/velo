import fs from 'node:fs';

export const fileExists = (filePath: string) => {
  return fs.existsSync(filePath);
};
