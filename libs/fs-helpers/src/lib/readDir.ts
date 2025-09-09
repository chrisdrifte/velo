import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Reads a directory and returns an array of full paths for all entries
 */
export async function readDir(directory: string): Promise<string[]> {
  const files: string[] = [];
  
  const entries = await fs.readdir(directory);
  for (const entry of entries) {
    files.push(path.join(directory, entry));
  }
  
  return files;
}