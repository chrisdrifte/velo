import path from 'node:path';
import { fileExists } from './fileExists.js';

/**
 * Find the monorepo root by looking for nx.json file
 * @param startDir - The directory to start searching from (typically the current file's directory)
 * @returns The absolute path to the monorepo root
 * @throws Error if the monorepo root cannot be found
 */
export function findMonorepoRoot(startDir: string): string {
  let dir = startDir;
  while (dir !== path.dirname(dir)) {
    if (fileExists(path.join(dir, 'nx.json'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  
  // Check the filesystem root as well
  if (fileExists(path.join(dir, 'nx.json'))) {
    return dir;
  }
  
  throw new Error(`Could not find monorepo root (nx.json) starting from: ${startDir}`);
}