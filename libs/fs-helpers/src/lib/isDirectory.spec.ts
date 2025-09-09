import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs/promises';
import { isDirectory } from './isDirectory.js';

vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('isDirectory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return true for directories', async () => {
    const mockStat = { isDirectory: vi.fn().mockReturnValue(true) };
    mockFs.stat.mockResolvedValue(mockStat as any);

    const result = await isDirectory('/test/dir');

    expect(result).toBe(true);
    expect(mockFs.stat).toHaveBeenCalledWith('/test/dir');
    expect(mockStat.isDirectory).toHaveBeenCalled();
  });

  it('should return false for files', async () => {
    const mockStat = { isDirectory: vi.fn().mockReturnValue(false) };
    mockFs.stat.mockResolvedValue(mockStat as any);

    const result = await isDirectory('/test/file.txt');

    expect(result).toBe(false);
  });

  it('should return false when path does not exist', async () => {
    mockFs.stat.mockRejectedValue(new Error('ENOENT'));

    const result = await isDirectory('/nonexistent/path');

    expect(result).toBe(false);
  });

  it('should return false on permission errors', async () => {
    mockFs.stat.mockRejectedValue(new Error('EACCES'));

    const result = await isDirectory('/forbidden/path');

    expect(result).toBe(false);
  });
});