import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

// Hoisted, safe mocks
vi.mock('node:fs/promises', () => {
  const mod = { readFile: vi.fn(), mkdir: vi.fn() };
  return { default: mod };
});

vi.mock('../helpers/writeFile.js', () => ({
  writeFile: vi.fn(async () => {}),
}));

import fs from 'node:fs/promises';
import { writeFile } from '../helpers/writeFile.js';
import { Sync } from './Sync.js';
import { config } from '../config/config.js';

describe('Sync', () => {
  const readFileMock = (fs as any).readFile as Mock;
  const mkdirMock = (fs as any).mkdir as Mock;

  beforeEach(() => {
    vi.clearAllMocks();

    // Default: simulate existing prod/dev files with some values
    readFileMock.mockImplementation(async (p: string) => {
      switch (p) {
        case config.paths.envProdLocal:
          return `# existing
NO_WATCH_CMS=true
STOREFRONT_HOST=wrong.local
`;
        case config.paths.envDevLocal:
          return `NO_WATCH_PIM=false
`;
        default: {
          const err: any = new Error('ENOENT');
          err.code = 'ENOENT';
          throw err;
        }
      }
    });

    mkdirMock.mockResolvedValue(undefined);
  });

  it('run() writes prod env, dev env, types, and reusable workflow', async () => {
    const sync = new Sync();
    await sync.run();

    const calls = (writeFile as Mock).mock.calls;

    // 1) .env.production.local
    const prodCall = calls.find(([p]) => p === config.paths.envProdLocal);
    expect(prodCall).toBeDefined();
    const prodContent = String(prodCall?.[1]);

    // preserves NO_WATCH_CMS=true (generated would be empty)
    expect(prodContent).toContain('NO_WATCH_CMS=true');
    // overwrites STOREFRONT_HOST with default 'velo.localhost'
    expect(prodContent).toContain('STOREFRONT_HOST=velo.localhost');
    expect(
      prodContent.startsWith('# This file was automatically generated')
    ).toBe(true);

    // 2) .env.dev.local
    const devCall = calls.find(([p]) => p === config.paths.envDevLocal);
    expect(devCall).toBeDefined();
    const devContent = String(devCall?.[1]);

    // *_INTERNAL hostnames get "-dev" appended (note trailing slash from WHATWG URL)
    expect(devContent).toContain('CMS_URL_INTERNAL=http://cms-dev:3001/');
    // preserves NO_WATCH_PIM=false
    expect(devContent).toContain('NO_WATCH_PIM=false');

    // 3) libs/env-types/src/process.d.ts
    const dtsCall = calls.find(([p]) => p === config.paths.envTypesProcessDts);
    expect(dtsCall).toBeDefined();
    const dtsContent = String(dtsCall?.[1]);
    expect(dtsContent).toContain('interface ProcessEnv');
    expect(dtsContent).toContain('COMPOSE_PROFILES: string;'); // required
    expect(dtsContent).toContain('NO_WATCH_CMS?: string;'); // optional

    // 4) .github/workflows/_setup-env.yml
    const wfCall = calls.find(([p]) => p === config.paths.ghReusableSetupEnv);
    expect(wfCall).toBeDefined();
    const wfContent = String(wfCall?.[1]);
    expect(wfContent).toContain('name: _setup-env');
    expect(wfContent).toContain(
      'COMPOSE_PROFILES=${{ secrets.COMPOSE_PROFILES }}'
    );
  });

  it('preserves existing non-empty only when new would be empty; otherwise overwrites', async () => {
    // Existing prod .env sets COMPOSE_PROJECT_NAME to a custom value,
    // but default is non-empty ("velo") → should overwrite.
    readFileMock.mockImplementation(async (p: string) => {
      if (p === config.paths.envProdLocal) {
        return `COMPOSE_PROJECT_NAME=my-custom
NO_WATCH_STOREFRONT=true
`;
      }
      if (p === config.paths.envDevLocal) {
        const err: any = new Error('ENOENT');
        err.code = 'ENOENT';
        throw err;
      }
      const err: any = new Error('ENOENT');
      err.code = 'ENOENT';
      throw err;
    });

    const sync = new Sync();
    await sync.run();

    const calls = (writeFile as Mock).mock.calls;
    const prodCall = calls.find(([p]) => p === config.paths.envProdLocal);
    expect(prodCall).toBeDefined();
    const prodContent = String(prodCall?.[1]);

    // Overwrite non-empty default
    expect(prodContent).toContain('COMPOSE_PROJECT_NAME=velo');
    expect(prodContent).not.toContain('COMPOSE_PROJECT_NAME=my-custom');

    // Preserve existing when generated would be empty
    expect(prodContent).toContain('NO_WATCH_STOREFRONT=true');
  });
});
