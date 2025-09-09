import { fileURLToPath } from 'node:url';
import path from 'node:path';

const currentFile = fileURLToPath(import.meta.url);

const monorepoRoot = path.resolve(currentFile, '../../../../..');

const libsDir = path.join(monorepoRoot, 'libs');
const dataDir = path.join(monorepoRoot, 'libs/i18n/src/data');

export { libsDir, dataDir };
