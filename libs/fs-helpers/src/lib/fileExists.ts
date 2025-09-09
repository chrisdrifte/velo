import fs from 'node:fs';

/**
 * Synchronously checks if a file exists at the given path
 */
export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}