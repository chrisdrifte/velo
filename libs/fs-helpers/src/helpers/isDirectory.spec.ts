import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs/promises';
import { isDirectory } from './isDirectory.js';

// Mock the fs module
vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('isDirectory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return true when path is a directory', async () => {
    const dirPath = '/test/dir';
    const mockStat = { isDirectory: () => true };
    
    mockFs.stat.mockResolvedValue(mockStat as any);

    const result = await isDirectory(dirPath);

    expect(mockFs.stat).toHaveBeenCalledWith(dirPath);
    expect(result).toBe(true);
  });

  it('should return false when path is not a directory', async () => {
    const filePath = '/test/file.txt';
    const mockStat = { isDirectory: () => false };
    
    mockFs.stat.mockResolvedValue(mockStat as any);

    const result = await isDirectory(filePath);

    expect(mockFs.stat).toHaveBeenCalledWith(filePath);
    expect(result).toBe(false);
  });

  it('should return false when path does not exist', async () => {
    const nonexistentPath = '/test/nonexistent';
    
    mockFs.stat.mockRejectedValue(new Error('Path not found'));

    const result = await isDirectory(nonexistentPath);

    expect(mockFs.stat).toHaveBeenCalledWith(nonexistentPath);
    expect(result).toBe(false);
  });
});