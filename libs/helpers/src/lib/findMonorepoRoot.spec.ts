import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { findMonorepoRoot, findMonorepoRootFromModule } from './findMonorepoRoot.js';

vi.mock('node:fs');

describe('findMonorepoRoot', () => {
  it('should find monorepo root when nx.json exists', () => {
    const mockExistsSync = vi.mocked(fs.existsSync);
    mockExistsSync.mockImplementation((filePath) => {
      return filePath === path.join('/home/project', 'nx.json');
    });

    const result = findMonorepoRoot('/home/project/libs/some-lib/src');
    expect(result).toBe('/home/project');
  });

  it('should traverse up directories to find nx.json', () => {
    const mockExistsSync = vi.mocked(fs.existsSync);
    mockExistsSync.mockImplementation((filePath) => {
      return filePath === path.join('/home/project', 'nx.json');
    });

    const result = findMonorepoRoot('/home/project/libs/some-lib/src/lib/config');
    expect(result).toBe('/home/project');
  });

  it('should throw error when nx.json is not found', () => {
    const mockExistsSync = vi.mocked(fs.existsSync);
    mockExistsSync.mockReturnValue(false);

    expect(() => {
      findMonorepoRoot('/some/random/path');
    }).toThrow('Could not find monorepo root (nx.json) starting from: /some/random/path');
  });
});

describe('findMonorepoRootFromModule', () => {
  it('should find monorepo root from module URL', () => {
    const mockExistsSync = vi.mocked(fs.existsSync);
    mockExistsSync.mockImplementation((filePath) => {
      return filePath === path.join('/home/project', 'nx.json');
    });

    const moduleUrl = 'file:///home/project/libs/some-lib/src/index.ts';
    const result = findMonorepoRootFromModule(moduleUrl);
    expect(result).toBe('/home/project');
  });
});