export const isI18nFile = (filePath: string) => {
  return filePath.endsWith('.json') && filePath.match(/\.([a-z]{2})\.json$/);
};
