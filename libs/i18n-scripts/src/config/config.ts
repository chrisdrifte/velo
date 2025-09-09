import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { findMonorepoRootFromModule } from '@velo/helpers';

const currentFile = fileURLToPath(import.meta.url);
const here = path.dirname(currentFile);

const monorepoRoot = findMonorepoRootFromModule(import.meta.url);

const libsDir = path.join(monorepoRoot, 'libs');
const dataDir = path.join(monorepoRoot, 'libs/i18n/src/data');

export { libsDir, dataDir };
