import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs/promises';
import { findFilesWithExtension, findSvgFiles } from './findFilesWithExtension.js';

// Mock the fs module
vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('findFilesWithExtension', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should find files with specific extension in directory', async () => {
    const directory = '/test/dir';
    const extension = '.svg';
    
    mockFs.readdir.mockResolvedValue([
      { name: 'file1.svg', isDirectory: () => false, isFile: () => true },
      { name: 'file2.png', isDirectory: () => false, isFile: () => true },
      { name: 'file3.svg', isDirectory: () => false, isFile: () => true },
    ] as any);

    const result = await findFilesWithExtension(directory, extension);

    expect(result).toEqual([
      '/test/dir/file1.svg',
      '/test/dir/file3.svg'
    ]);
  });

  it('should handle extension without leading dot', async () => {
    const directory = '/test/dir';
    const extension = 'svg';
    
    mockFs.readdir.mockResolvedValue([
      { name: 'file1.svg', isDirectory: () => false, isFile: () => true },
    ] as any);

    const result = await findFilesWithExtension(directory, extension);

    expect(result).toEqual(['/test/dir/file1.svg']);
  });

  it('should recursively search subdirectories', async () => {
    const directory = '/test/dir';
    const extension = '.svg';
    
    // First call for root directory
    mockFs.readdir
      .mockResolvedValueOnce([
        { name: 'file1.svg', isDirectory: () => false, isFile: () => true },
        { name: 'subdir', isDirectory: () => true, isFile: () => false },
      ] as any)
      // Second call for subdirectory
      .mockResolvedValueOnce([
        { name: 'file2.svg', isDirectory: () => false, isFile: () => true },
      ] as any);

    const result = await findFilesWithExtension(directory, extension);

    expect(result).toEqual([
      '/test/dir/file1.svg',
      '/test/dir/subdir/file2.svg'
    ]);
    expect(mockFs.readdir).toHaveBeenCalledTimes(2);
  });

  it('should return empty array when directory does not exist', async () => {
    const directory = '/nonexistent/dir';
    const extension = '.svg';
    
    mockFs.readdir.mockRejectedValue(new Error('Directory not found'));

    const result = await findFilesWithExtension(directory, extension);

    expect(result).toEqual([]);
  });

  it('should return sorted results', async () => {
    const directory = '/test/dir';
    const extension = '.svg';
    
    mockFs.readdir.mockResolvedValue([
      { name: 'z-file.svg', isDirectory: () => false, isFile: () => true },
      { name: 'a-file.svg', isDirectory: () => false, isFile: () => true },
      { name: 'm-file.svg', isDirectory: () => false, isFile: () => true },
    ] as any);

    const result = await findFilesWithExtension(directory, extension);

    expect(result).toEqual([
      '/test/dir/a-file.svg',
      '/test/dir/m-file.svg',
      '/test/dir/z-file.svg'
    ]);
  });
});

describe('findSvgFiles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should find SVG files using findFilesWithExtension', async () => {
    const directory = '/test/dir';
    
    mockFs.readdir.mockResolvedValue([
      { name: 'icon.svg', isDirectory: () => false, isFile: () => true },
      { name: 'image.png', isDirectory: () => false, isFile: () => true },
    ] as any);

    const result = await findSvgFiles(directory);

    expect(result).toEqual(['/test/dir/icon.svg']);
  });
});