import { describe, it, expect, vi, beforeEach } from 'vitest';
import { findSvgFiles } from './findSvgFiles.js';
import fs from 'node:fs/promises';

// Mock the fs module
vi.mock('node:fs/promises', () => ({
  default: {
    readdir: vi.fn()
  }
}));

describe('findSvgFiles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('finds SVG files in a directory', async () => {
    const mockEntries = [
      { name: 'icon1.svg', isDirectory: () => false, isFile: () => true },
      { name: 'icon2.svg', isDirectory: () => false, isFile: () => true },
      { name: 'readme.txt', isDirectory: () => false, isFile: () => true }
    ];
    (fs.readdir as any).mockResolvedValue(mockEntries);

    const result = await findSvgFiles('/test/directory');

    expect(fs.readdir).toHaveBeenCalledWith('/test/directory', { withFileTypes: true });
    expect(result).toEqual([
      '/test/directory/icon1.svg',
      '/test/directory/icon2.svg'
    ]);
  });

  it('recursively searches subdirectories', async () => {
    const mockRootEntries = [
      { name: 'root.svg', isDirectory: () => false, isFile: () => true },
      { name: 'subdir', isDirectory: () => true, isFile: () => false }
    ];
    const mockSubEntries = [
      { name: 'nested.svg', isDirectory: () => false, isFile: () => true }
    ];

    (fs.readdir as any)
      .mockResolvedValueOnce(mockRootEntries)
      .mockResolvedValueOnce(mockSubEntries);

    const result = await findSvgFiles('/test');

    expect(fs.readdir).toHaveBeenCalledTimes(2);
    expect(fs.readdir).toHaveBeenCalledWith('/test', { withFileTypes: true });
    expect(fs.readdir).toHaveBeenCalledWith('/test/subdir', { withFileTypes: true });
    expect(result).toEqual([
      '/test/root.svg',
      '/test/subdir/nested.svg'
    ]);
  });

  it('ignores non-SVG files', async () => {
    const mockEntries = [
      { name: 'image.png', isDirectory: () => false, isFile: () => true },
      { name: 'icon.svg', isDirectory: () => false, isFile: () => true },
      { name: 'document.pdf', isDirectory: () => false, isFile: () => true },
      { name: 'style.css', isDirectory: () => false, isFile: () => true }
    ];
    (fs.readdir as any).mockResolvedValue(mockEntries);

    const result = await findSvgFiles('/test');

    expect(result).toEqual(['/test/icon.svg']);
  });

  it('handles empty directories', async () => {
    (fs.readdir as any).mockResolvedValue([]);

    const result = await findSvgFiles('/empty');

    expect(result).toEqual([]);
  });

  it('returns empty array when directory cannot be read', async () => {
    (fs.readdir as any).mockRejectedValue(new Error('Directory not found'));

    const result = await findSvgFiles('/nonexistent');

    expect(result).toEqual([]);
  });

  it('sorts the results', async () => {
    const mockEntries = [
      { name: 'z-icon.svg', isDirectory: () => false, isFile: () => true },
      { name: 'a-icon.svg', isDirectory: () => false, isFile: () => true },
      { name: 'm-icon.svg', isDirectory: () => false, isFile: () => true }
    ];
    (fs.readdir as any).mockResolvedValue(mockEntries);

    const result = await findSvgFiles('/test');

    expect(result).toEqual([
      '/test/a-icon.svg',
      '/test/m-icon.svg',
      '/test/z-icon.svg'
    ]);
  });

  it('handles mixed file types and directories', async () => {
    const mockRootEntries = [
      { name: 'file.txt', isDirectory: () => false, isFile: () => true },
      { name: 'icons', isDirectory: () => true, isFile: () => false },
      { name: 'root.svg', isDirectory: () => false, isFile: () => true }
    ];
    const mockIconsEntries = [
      { name: 'nested.svg', isDirectory: () => false, isFile: () => true },
      { name: 'config.json', isDirectory: () => false, isFile: () => true }
    ];

    (fs.readdir as any)
      .mockResolvedValueOnce(mockRootEntries)
      .mockResolvedValueOnce(mockIconsEntries);

    const result = await findSvgFiles('/test');

    expect(result).toEqual([
      '/test/icons/nested.svg',
      '/test/root.svg'
    ]);
  });

  it('handles case sensitivity correctly', async () => {
    const mockEntries = [
      { name: 'Icon.SVG', isDirectory: () => false, isFile: () => true },
      { name: 'icon.svg', isDirectory: () => false, isFile: () => true },
      { name: 'icon.Svg', isDirectory: () => false, isFile: () => true }
    ];
    (fs.readdir as any).mockResolvedValue(mockEntries);

    const result = await findSvgFiles('/test');

    // Only lowercase .svg should match
    expect(result).toEqual(['/test/icon.svg']);
  });
});