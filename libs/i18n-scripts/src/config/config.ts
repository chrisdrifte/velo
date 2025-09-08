import path from 'node:path';

// When script runs from libs/i18n-scripts cwd, go up to workspace root
const monorepoRoot = path.resolve(process.cwd(), '../..');

const libsDir = path.join(monorepoRoot, 'libs');
const dataDir = path.join(monorepoRoot, 'libs/i18n/src/data');

export { libsDir, dataDir };
