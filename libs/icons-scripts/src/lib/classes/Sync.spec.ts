import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { Sync } from './Sync.js';
import { findFilesWithExtension, writeFile } from '@velo/fs-helpers';
import fs from 'node:fs/promises';

vi.mock('@velo/fs-helpers', () => ({
  findFilesWithExtension: vi.fn(() => []),
  writeFile: vi.fn(),
  findMonorepoRoot: vi.fn(() => '/mock/root'),
}));

vi.mock('node:fs/promises', () => ({
  default: {
    readFile: vi.fn(),
    rm: vi.fn(),
    mkdir: vi.fn(),
  },
}));

vi.mock('@svgr/core', () => ({
  transform: vi.fn(() => 'const TestIcon = (props) => <svg {...props}><path d="test" /></svg>;'),
}));

const SVG_DIR = '/test/svgs';

describe('Sync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const getSyncInstance = () => new Sync();

  const expectWriteFileCall = (pathPattern: string, contentMatcher?: string | RegExp) => {
    const writeCall = (writeFile as Mock).mock.calls.find(
      ([path]) => path.includes(pathPattern)
    );
    expect(writeCall).toBeDefined();
    
    if (contentMatcher) {
      const content = writeCall?.[1];
      if (typeof contentMatcher === 'string') {
        expect(content).toContain(contentMatcher);
      } else {
        expect(content).toMatch(contentMatcher);
      }
    }
  };

  describe('when no SVG files exist', () => {
    beforeEach(() => {
      (findFilesWithExtension as Mock).mockResolvedValue([]);
    });

    it('should create empty output files', async () => {
      const sync = getSyncInstance();
      await sync.run();

      expectWriteFileCall('index.ts', 'export type { IconProps }');
      expectWriteFileCall('names.ts', 'export type IconName = never');
      expect(writeFile as Mock).toHaveBeenCalledTimes(2);
    });
  });

  describe('when valid PascalCase SVG files exist', () => {
    beforeEach(() => {
      (findFilesWithExtension as Mock).mockResolvedValue([
        `${SVG_DIR}/Alert.svg`,
        `${SVG_DIR}/Check.svg`,
        `${SVG_DIR}/CircleFill.svg`,
      ]);

      (fs.readFile as Mock).mockImplementation((path: string) => {
        if (path.includes('Alert.svg')) {
          return '<svg><path d="alert-path" /></svg>';
        }
        if (path.includes('Check.svg')) {
          return '<svg><path d="check-path" /></svg>';
        }
        if (path.includes('CircleFill.svg')) {
          return '<svg><path d="circle-path" /></svg>';
        }
        return '<svg></svg>';
      });
    });

    it('should generate icon components with Icon suffix', async () => {
      const sync = getSyncInstance();
      await sync.run();

      expectWriteFileCall('AlertIcon.tsx', 'AlertIcon');
      expectWriteFileCall('CheckIcon.tsx', 'CheckIcon');
      expectWriteFileCall('CircleFillIcon.tsx', 'CircleFillIcon');
    });

    it('should generate index file with exports', async () => {
      const sync = getSyncInstance();
      await sync.run();

      expectWriteFileCall('index.ts', 'export { default as AlertIcon }');
      expectWriteFileCall('index.ts', 'export { default as CheckIcon }');
      expectWriteFileCall('index.ts', 'export { default as CircleFillIcon }');
    });

    it('should generate names file with TypeScript types', async () => {
      const sync = getSyncInstance();
      await sync.run();

      expectWriteFileCall('names.ts', 'AlertIcon');
      expectWriteFileCall('names.ts', 'CheckIcon');
      expectWriteFileCall('names.ts', 'CircleFillIcon');
      expectWriteFileCall('names.ts', /export type IconName.*AlertIcon.*CheckIcon.*CircleFillIcon/s);
    });

    it('should clean output directory before generation', async () => {
      const sync = getSyncInstance();
      await sync.run();

      expect(fs.rm).toHaveBeenCalledWith(
        expect.stringContaining('__generated__'),
        { recursive: true, force: true }
      );
    });
  });

  describe('when SVG files have special suffixes', () => {
    beforeEach(() => {
      (findFilesWithExtension as Mock).mockResolvedValue([
        `${SVG_DIR}/Heart.keepcolor.svg`,
        `${SVG_DIR}/Star.raw.svg`,
      ]);

      (fs.readFile as Mock).mockResolvedValue('<svg><path d="test" /></svg>');
    });

    it('should handle keepcolor and raw suffixes', async () => {
      const sync = getSyncInstance();
      await sync.run();

      expectWriteFileCall('HeartIcon.tsx', 'HeartIcon');
      expectWriteFileCall('StarIcon.tsx', 'StarIcon');
    });
  });

  describe('when SVG files are not in PascalCase', () => {
    beforeEach(() => {
      (findFilesWithExtension as Mock).mockResolvedValue([
        `${SVG_DIR}/kebab-case.svg`,
        `${SVG_DIR}/snake_case.svg`,
        `${SVG_DIR}/lowercase.svg`,
      ]);
    });

    it('should skip invalid files and continue processing', async () => {
      const sync = getSyncInstance();
      await sync.run();

      // Should still create empty output since all files were invalid
      expectWriteFileCall('index.ts');
      expectWriteFileCall('names.ts');
      
      // Should not create any icon component files
      expect((writeFile as Mock).mock.calls.filter(
        ([path]) => path.endsWith('.tsx')
      )).toHaveLength(0);
    });
  });

  describe('when component names collide', () => {
    beforeEach(() => {
      (findFilesWithExtension as Mock).mockResolvedValue([
        `${SVG_DIR}/Alert.svg`,
        `${SVG_DIR}/Alert.keepcolor.svg`,
      ]);
    });

    it('should throw an error for name collisions', async () => {
      const sync = getSyncInstance();
      await expect(sync.run()).rejects.toThrow('component name collisions');
    });
  });

  describe('when SVG content is invalid', () => {
    beforeEach(() => {
      (findFilesWithExtension as Mock).mockResolvedValue([`${SVG_DIR}/Valid.svg`]);
      (fs.readFile as Mock).mockRejectedValue(new Error('File read error'));
    });

    it('should handle file read errors gracefully', async () => {
      const sync = getSyncInstance();
      await expect(sync.run()).rejects.toThrow('Failed to generate component');
    });
  });
});