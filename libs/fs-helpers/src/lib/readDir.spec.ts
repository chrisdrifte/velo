import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs/promises';
import { readDir } from './readDir.js';

vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('readDir', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should read directory and return full paths', async () => {
    mockFs.readdir.mockResolvedValue(['file1.txt', 'file2.txt', 'subdir'] as any);

    const result = await readDir('/test/dir');

    expect(result).toEqual([
      '/test/dir/file1.txt',
      '/test/dir/file2.txt',
      '/test/dir/subdir',
    ]);
    expect(mockFs.readdir).toHaveBeenCalledWith('/test/dir');
  });

  it('should return empty array for empty directory', async () => {
    mockFs.readdir.mockResolvedValue([] as any);

    const result = await readDir('/empty/dir');

    expect(result).toEqual([]);
  });

  it('should handle paths with trailing slash', async () => {
    mockFs.readdir.mockResolvedValue(['file.txt'] as any);

    const result = await readDir('/test/dir/');

    expect(result).toEqual(['/test/dir/file.txt']);
  });
});