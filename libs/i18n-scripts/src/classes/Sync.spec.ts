import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { Sync } from './Sync.js';

import { findI18nFiles } from '../helpers/findI18nFiles.js';
import { readJsonFile } from '../helpers/readJsonFile.js';
import { writeJsonFile } from '../helpers/writeJsonFile.js';
import { readDir } from '../helpers/readDir.js';

vi.mock('../helpers/findI18nFiles.js', () => ({
  findI18nFiles: vi.fn(() => []),
}));

vi.mock('../helpers/readDir.js', () => ({
  readDir: vi.fn(() => ({})),
}));

vi.mock('../helpers/readJsonFile.js', () => ({
  readJsonFile: vi.fn(() => ({})),
}));

vi.mock('../helpers/writeJsonFile.js', () => ({
  writeJsonFile: vi.fn(),
}));

vi.mock('../helpers/writeFile.js', () => ({
  writeFile: vi.fn(),
}));

const ROOT_DIR = '/home/test/velo/libs';
const OUT_DIR = '/home/test/velo/libs/i18n/src/data';

const sourcePath = `${ROOT_DIR}/ui/Button/Button.en.json`;
const targetPath = `${ROOT_DIR}/i18n/src/data/en.json`;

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

    console.log((writeJsonFile as Mock).mock.calls);

    expect(write).toBeDefined();

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(write![1]).toEqual(data);
  };

  describe('makes no updates if no sources', async () => {
    it('writes synced data to the target file', async () => {
      const sync = getSyncInstance();

      await sync.up();

      expect(writeJsonFile as Mock).not.toHaveBeenCalled();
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
  });

  describe('syncs values from target to source', () => {
    const sourcePath = `${ROOT_DIR}/ui/Button/Button.en.json`;

    beforeEach(async () => {
      /**
       * Mock file/directory structure
       */
      (findI18nFiles as Mock).mockResolvedValue([sourcePath]);

      /**
       * Mock file/directory structure
       */
      (readDir as Mock).mockImplementation((filePath) => {
        switch (filePath) {
          case OUT_DIR:
            return ['en.json'];
        }

        return [];
      });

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
        }

        return {};
      });
    });

    it.only('writes synced data to the source file', async () => {
      const sync = getSyncInstance();

      await sync.down();

      expectWriteOp(sourcePath, {
        text: 'Click here',
      });
    });
  });
});
