import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const currentFile = fileURLToPath(import.meta.url);
const here = path.dirname(currentFile);

// In development, we're at libs/i18n-scripts/src/config
// In built version, we're at libs/i18n-scripts/dist (after bundling)
// Find the monorepo root by looking for package.json
function findMonorepoRoot(startDir: string): string {
  let dir = startDir;
  while (dir !== path.dirname(dir)) {
    if (path.basename(dir) === 'libs' && 
        fs.existsSync(path.join(path.dirname(dir), 'package.json'))) {
      return path.dirname(dir);
    }
    dir = path.dirname(dir);
  }
  // Fallback to relative path calculation
  return path.resolve(here, '../../../..');
}

const monorepoRoot = findMonorepoRoot(here);

const libsDir = path.join(monorepoRoot, 'libs');
const dataDir = path.join(monorepoRoot, 'libs/i18n/src/data');

export { libsDir, dataDir };
