import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { Sync } from './Sync.js';

import { fileExists, readDir, readJsonFile, writeFile, writeJsonFile } from '@velo/fs-helpers';
import { findI18nFiles } from '../helpers/findI18nFiles.js';

vi.mock('@velo/fs-helpers', () => ({
  fileExists: vi.fn(() => false),
  readDir: vi.fn(() => []),
  readJsonFile: vi.fn(() => ({})),
  writeFile: vi.fn(),
  writeJsonFile: vi.fn(),
  findMonorepoRoot: vi.fn(() => '/mock/root'),
}));

vi.mock('../helpers/findI18nFiles.js', () => ({
  findI18nFiles: vi.fn(() => []),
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

  const expectWriteJsonFileOp = (pathToFind: string, data: object) => {
    const write = (writeJsonFile as Mock).mock.calls.find(
      ([path]) => path === pathToFind
    );

    expect(write).toBeDefined();

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(write![1]).toEqual(data);
  };

  const expectWriteFileOp = (pathToFind: string, data: object) => {
    const write = (writeFile as Mock).mock.calls.find(
      ([path]) => path === pathToFind
    );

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

      (fileExists as Mock).mockImplementation((filePath) => {
        switch (filePath) {
          case `${ROOT_DIR}/ui/Button/Button.tsx`:
            return true;
        }

        return false;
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
            return {};
        }

        return {};
      });
    });

    it('writes synced data to the target file', async () => {
      const sync = getSyncInstance();

      await sync.up();

      expectWriteJsonFileOp(targetPath, {
        ui: { Button: { text: 'Click me' } },
      });
    });

    it('updates index file', async () => {
      const sync = getSyncInstance();

      await sync.up();

      expectWriteFileOp(sync.getIndexPath(), expect.any(String));
    });

    it('creates hook file', async () => {
      const sync = getSyncInstance();

      await sync.down();

      expectWriteFileOp(
        `${ROOT_DIR}/ui/Button/useButtonDict.gen.ts`,
        expect.any(String)
      );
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

      (fileExists as Mock).mockImplementation((filePath) => {
        switch (filePath) {
          case `${ROOT_DIR}/ui/Button/Button.tsx`:
            return true;
        }

        return false;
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

    it('writes synced data to the source file', async () => {
      const sync = getSyncInstance();

      await sync.down();

      expectWriteJsonFileOp(sourcePath, {
        text: 'Click here',
      });
    });

    it('updates index file', async () => {
      const sync = getSyncInstance();

      await sync.down();

      expectWriteFileOp(sync.getIndexPath(), expect.any(String));
    });

    it('creates hook file', async () => {
      const sync = getSyncInstance();

      await sync.down();

      expectWriteFileOp(
        `${ROOT_DIR}/ui/Button/useButtonDict.gen.ts`,
        expect.any(String)
      );
    });
  });

  describe('warns on duplicate sources', () => {
    beforeEach(async () => {
      /**
       * Mock file/directory structure
       */
      (findI18nFiles as Mock).mockResolvedValue([
        `${ROOT_DIR}/ui/Button1/Button.en.json`,
        `${ROOT_DIR}/ui/Button2/Button.en.json`,
      ]);

      (fileExists as Mock).mockImplementation((filePath) => {
        switch (filePath) {
          case `${ROOT_DIR}/ui/Button1/Button.tsx`:
            return true;

          case `${ROOT_DIR}/ui/Button2/Button.tsx`:
            return true;
        }

        return false;
      });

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
    });

    it('does not write files', async () => {
      const sync = getSyncInstance();

      try {
        await sync.down();
      } catch {
        // do nothing
      }

      expect(writeFile as Mock).not.toHaveBeenCalled();
      expect(writeJsonFile as Mock).not.toHaveBeenCalled();
    });
  });
});
