import fs from 'node:fs';

export const readJsonFile = async (file: string) => {
  const text = await fs.promises.readFile(file, 'utf8').catch(() => '{}');
  return JSON.parse(text);
};
