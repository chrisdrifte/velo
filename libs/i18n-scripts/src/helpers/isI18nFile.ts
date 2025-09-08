/** Checks if a file path represents an i18n JSON file (ends with .{language}.json) */
export const isI18nFile = (filePath: string) => {
  return /\.([a-z]{2})\.json$/.test(filePath) && !filePath.match(/\.([a-z]{2})\.([a-z]{2})\.json$/);
};
