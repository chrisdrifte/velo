import fs from 'node:fs';

export const writeFile = async (file: string, data: string) => {
  await fs.promises.writeFile(file, data, { flag: 'w', encoding: 'utf8' });
};
