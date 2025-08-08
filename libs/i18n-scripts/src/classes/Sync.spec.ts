import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { Sync } from './Sync.js';

import { findI18nFiles } from '../helpers/findI18nFiles.js';
import { readJsonFile } from '../helpers/readJsonFile.js';
import { writeJsonFile } from '../helpers/writeJsonFile.js';

vi.mock('../helpers/findI18nFiles.js', () => ({
  findI18nFiles: vi.fn(() => []),
}));

vi.mock('../helpers/readJsonFile.js', () => ({
  readJsonFile: vi.fn(() => ({})),
}));

vi.mock('../helpers/writeJsonFile.js', () => ({
  writeJsonFile: vi.fn(),
}));

const ROOT_DIR = '/home/test/velo/libs';
const OUT_DIR = '/home/test/velo/libs/i18n/src/data';

const sourcePath = `${ROOT_DIR}/ui/Button/Button.en.json`;
const targetPath = `${ROOT_DIR}/i18n/src/data/en.json`;
const indexPath = `${ROOT_DIR}/i18n/src/data/index.json`;

describe('Sync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  const getSyncInstance = () => new Sync(ROOT_DIR, OUT_DIR);

  const expectWriteOp = (pathToFind: string, data: object) => {
    const write = (writeJsonFile as Mock).mock.calls.find(
      ([path]) => path === pathToFind
    );

    expect(write).toBeDefined();
    expect(write![1]).toEqual(data);
  };

  describe('only updates index file if no sources', async () => {
    it('writes synced data to the target file', async () => {
      const sync = getSyncInstance();

      await sync.up();

      expect(writeJsonFile as Mock).toHaveBeenCalledTimes(1);

      expectWriteOp(indexPath, {
        languages: [],
      });
    });
  });

  describe('syncs values from source to target', async () => {
    beforeEach(async () => {
      /**
       * Mock file/directory structure
       */
      (findI18nFiles as Mock).mockResolvedValue([sourcePath]);

      /**
       * Mock file content
       */
      (readJsonFile as Mock).mockImplementation((filePath) => {
        switch (filePath) {
          case sourcePath:
            return {
              text: 'Click me',
            };

          case targetPath:
            return {};

          case indexPath:
            return {};
        }

        return {};
      });
    });

    it('writes synced data to the target file', async () => {
      const sync = getSyncInstance();

      await sync.up();

      expectWriteOp(targetPath, {
        ui: { Button: { text: 'Click me' } },
      });
    });

    it('writes languages data to the index file', async () => {
      const sync = getSyncInstance();

      await sync.up();

      expectWriteOp(indexPath, {
        languages: ['en'],
      });
    });
  });

  describe('syncs values from target to source', () => {
    const sourcePath = `${ROOT_DIR}/ui/Button/Button.en.json`;

    beforeEach(async () => {
      /**
       * Mock file/directory structure
       */
      (findI18nFiles as Mock).mockResolvedValue([sourcePath]);

      /**
       * Mock file content
       */
      (readJsonFile as Mock).mockImplementation((filePath) => {
        switch (filePath) {
          case sourcePath:
            return {
              text: 'Click me',
            };

          case targetPath:
            return {
              ui: { Button: { text: 'Click here' } },
            };

          case indexPath:
            return {
              languages: ['en'],
            };
        }

        return {};
      });
    });

    it('writes synced data to the source file', async () => {
      const sync = getSyncInstance();

      await sync.down();

      expectWriteOp(sourcePath, {
        text: 'Click here',
      });
    });
  });
});
