import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs/promises';
import { findFilesWithExtension } from './findFilesWithExtension.js';

vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('findFilesWithExtension', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should find files with specific extension', async () => {
    const mockEntries = [
      { name: 'file1.svg', isFile: () => true, isDirectory: () => false },
      { name: 'file2.png', isFile: () => true, isDirectory: () => false },
      { name: 'file3.svg', isFile: () => true, isDirectory: () => false },
    ];
    mockFs.readdir.mockResolvedValue(mockEntries as any);

    const result = await findFilesWithExtension('/test/dir', '.svg');

    expect(result).toEqual(['/test/dir/file1.svg', '/test/dir/file3.svg']);
  });

  it('should handle extension without leading dot', async () => {
    const mockEntries = [
      { name: 'file1.svg', isFile: () => true, isDirectory: () => false },
    ];
    mockFs.readdir.mockResolvedValue(mockEntries as any);

    const result = await findFilesWithExtension('/test/dir', 'svg');

    expect(result).toEqual(['/test/dir/file1.svg']);
  });

  it('should recursively search subdirectories', async () => {
    // First call - root directory
    mockFs.readdir
      .mockResolvedValueOnce([
        { name: 'file1.svg', isFile: () => true, isDirectory: () => false },
        { name: 'subdir', isFile: () => false, isDirectory: () => true },
      ] as any)
      // Second call - subdirectory
      .mockResolvedValueOnce([
        { name: 'file2.svg', isFile: () => true, isDirectory: () => false },
        { name: 'nested', isFile: () => false, isDirectory: () => true },
      ] as any)
      // Third call - nested subdirectory
      .mockResolvedValueOnce([
        { name: 'file3.svg', isFile: () => true, isDirectory: () => false },
      ] as any);

    const result = await findFilesWithExtension('/test/dir', '.svg');

    expect(result.sort()).toEqual([
      '/test/dir/file1.svg',
      '/test/dir/subdir/file2.svg',
      '/test/dir/subdir/nested/file3.svg',
    ]);
  });

  it('should return empty array when directory does not exist', async () => {
    mockFs.readdir.mockRejectedValue(new Error('ENOENT'));

    const result = await findFilesWithExtension('/nonexistent/dir', '.svg');

    expect(result).toEqual([]);
  });

  it('should return empty array when no files match extension', async () => {
    const mockEntries = [
      { name: 'file1.png', isFile: () => true, isDirectory: () => false },
      { name: 'file2.jpg', isFile: () => true, isDirectory: () => false },
    ];
    mockFs.readdir.mockResolvedValue(mockEntries as any);

    const result = await findFilesWithExtension('/test/dir', '.svg');

    expect(result).toEqual([]);
  });

  it('should sort results', async () => {
    const mockEntries = [
      { name: 'zebra.svg', isFile: () => true, isDirectory: () => false },
      { name: 'alpha.svg', isFile: () => true, isDirectory: () => false },
      { name: 'beta.svg', isFile: () => true, isDirectory: () => false },
    ];
    mockFs.readdir.mockResolvedValue(mockEntries as any);

    const result = await findFilesWithExtension('/test/dir', '.svg');

    expect(result).toEqual([
      '/test/dir/alpha.svg',
      '/test/dir/beta.svg',
      '/test/dir/zebra.svg',
    ]);
  });

  it('should handle permission errors gracefully', async () => {
    mockFs.readdir.mockRejectedValue(new Error('EACCES'));

    const result = await findFilesWithExtension('/forbidden/dir', '.svg');

    expect(result).toEqual([]);
  });
});