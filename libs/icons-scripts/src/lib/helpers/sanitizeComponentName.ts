/**
 * Sanitizes a file name to create a valid React component name
 * SVG files must be in PascalCase format
 */
export function sanitizeComponentName(fileName: string): string {
  // Remove file extension and special suffixes
  const name = fileName
    .replace(/\.svg$/, '')
    .replace(/\.keepcolor$/, '')
    .replace(/\.raw$/, '');

  // Check if the name is valid PascalCase
  if (!/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
    throw new Error(`SVG file '${fileName}' must be in PascalCase format (e.g., Alert.svg, CircleFill.svg). Please rename the file.`);
  }

  // Always add "Icon" suffix
  return `${name}Icon`;
}