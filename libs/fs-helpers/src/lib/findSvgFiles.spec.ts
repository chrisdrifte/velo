import { describe, it, expect, vi } from 'vitest';
import { findSvgFiles } from './findSvgFiles.js';
import { findFilesWithExtension } from './findFilesWithExtension.js';

vi.mock('./findFilesWithExtension.js');

const mockFindFilesWithExtension = vi.mocked(findFilesWithExtension);

describe('findSvgFiles', () => {
  it('should call findFilesWithExtension with .svg extension', async () => {
    const mockFiles = ['/test/file1.svg', '/test/file2.svg'];
    mockFindFilesWithExtension.mockResolvedValue(mockFiles);

    const result = await findSvgFiles('/test/directory');

    expect(result).toEqual(mockFiles);
    expect(mockFindFilesWithExtension).toHaveBeenCalledWith('/test/directory', '.svg');
  });

  it('should return empty array when no SVG files found', async () => {
    mockFindFilesWithExtension.mockResolvedValue([]);

    const result = await findSvgFiles('/empty/directory');

    expect(result).toEqual([]);
  });
});