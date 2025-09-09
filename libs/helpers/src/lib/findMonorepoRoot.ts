import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

/**
 * Find the monorepo root by looking for nx.json file
 * @param startDir - The directory to start searching from (typically the current file's directory)
 * @returns The absolute path to the monorepo root
 * @throws Error if the monorepo root cannot be found
 */
export function findMonorepoRoot(startDir: string): string {
  let dir = startDir;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'nx.json'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  
  throw new Error(`Could not find monorepo root (nx.json) starting from: ${startDir}`);
}

/**
 * Convenience function to find the monorepo root relative to the current module
 * Use this in script libraries that need to find the monorepo root
 */
export function findMonorepoRootFromModule(moduleUrl: string): string {
  const currentFile = fileURLToPath(moduleUrl);
  const here = path.dirname(currentFile);
  return findMonorepoRoot(here);
}