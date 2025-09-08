import fs from 'node:fs';

/** Synchronously checks if a file exists at the given path */
export const fileExists = (filePath: string) => {
  return fs.existsSync(filePath);
};
