import fs from 'node:fs';

export const writeJsonFile = async (file: string, data: unknown) => {
  const text = JSON.stringify(data, null, 2);
  await fs.promises.writeFile(file, text, { flag: 'w', encoding: 'utf8' });
};
