import path from 'node:path';
import fs from 'node:fs/promises';

/**
 * Reads a directory and returns an array of full paths for all entries.
 */
export async function readDir(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir);
  return entries.map(entry => path.join(dir, entry));
}