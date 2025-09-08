import fs from 'node:fs/promises';

/**
 * Creates a directory and any necessary parent directories.
 * Does nothing if the directory already exists.
 */
export async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}