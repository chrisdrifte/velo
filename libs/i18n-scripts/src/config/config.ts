import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { findMonorepoRoot } from '@velo/fs-helpers';

const currentFile = fileURLToPath(import.meta.url);
const here = path.dirname(currentFile);

const monorepoRoot = findMonorepoRoot(here);

const libsDir = path.join(monorepoRoot, 'libs');
const dataDir = path.join(monorepoRoot, 'libs/i18n/src/data');

export { libsDir, dataDir };
