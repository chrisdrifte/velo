import { isI18nFile } from './isI18nFile.js';
import path from 'node:path';
import { readJsonFile } from './readJsonFile.js';

export const extractI18nData = async (filePath: string) => {
  if (!isI18nFile(filePath)) {
    throw new Error(`File ${filePath} is not a valid i18n file.`);
  }

  const matchLib = filePath.match(/[/\\]libs[/\\](.*?)[/\\]/);

  if (!matchLib) {
    throw new Error(`Invalid file path: ${filePath}`);
  }

  const lib = matchLib[1];

  const basename = path.basename(filePath);
  const matchBase = basename.match(/^([A-Za-z0-9_-]+)\.([a-z]{2})\.json$/);

  if (!matchBase) {
    throw new Error(`Invalid file path: ${filePath}`);
  }

  const component = matchBase[1];
  const language = matchBase[2];

  const messages = await readJsonFile(filePath);

  return {
    filePath,
    lib,
    component,
    language,
    messages,
  };
};
