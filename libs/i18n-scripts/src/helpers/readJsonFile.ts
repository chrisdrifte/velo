import fs from 'node:fs';

/** Reads and parses a JSON file, returning empty object {} if file cannot be read */
export const readJsonFile = async (file: string) => {
  const text = await fs.promises.readFile(file, 'utf8').catch(() => '{}');
  return JSON.parse(text);
};
