import fs from 'node:fs/promises';

/**
 * Asynchronously checks if a file path is a directory using fs.stat.
 */
export async function isDirectory(filePath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(filePath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}