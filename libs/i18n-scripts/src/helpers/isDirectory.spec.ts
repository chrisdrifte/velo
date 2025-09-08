import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isDirectory } from './isDirectory.js';
import fs from 'node:fs';

// Mock the fs module
vi.mock('node:fs', () => ({
  default: {
    promises: {
      stat: vi.fn()
    }
  }
}));

describe('isDirectory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns true when path is a directory', async () => {
    const mockStat = { isDirectory: () => true };
    (fs.promises.stat as any).mockResolvedValue(mockStat);

    const result = await isDirectory('/path/to/directory');

    expect(fs.promises.stat).toHaveBeenCalledWith('/path/to/directory');
    expect(result).toBe(true);
  });

  it('returns false when path is a file', async () => {
    const mockStat = { isDirectory: () => false };
    (fs.promises.stat as any).mockResolvedValue(mockStat);

    const result = await isDirectory('/path/to/file.txt');

    expect(fs.promises.stat).toHaveBeenCalledWith('/path/to/file.txt');
    expect(result).toBe(false);
  });

  it('handles absolute paths', async () => {
    const mockStat = { isDirectory: () => true };
    (fs.promises.stat as any).mockResolvedValue(mockStat);

    const result = await isDirectory('/home/user/documents');

    expect(fs.promises.stat).toHaveBeenCalledWith('/home/user/documents');
    expect(result).toBe(true);
  });

  it('handles relative paths', async () => {
    const mockStat = { isDirectory: () => false };
    (fs.promises.stat as any).mockResolvedValue(mockStat);

    const result = await isDirectory('./src/components');

    expect(fs.promises.stat).toHaveBeenCalledWith('./src/components');
    expect(result).toBe(false);
  });

  it('throws error when path does not exist', async () => {
    const statError = new Error('ENOENT: no such file or directory');
    (fs.promises.stat as any).mockRejectedValue(statError);

    await expect(isDirectory('/nonexistent/path')).rejects.toThrow('ENOENT: no such file or directory');
  });

  it('throws error when access is denied', async () => {
    const permissionError = new Error('EACCES: permission denied');
    (fs.promises.stat as any).mockRejectedValue(permissionError);

    await expect(isDirectory('/protected/directory')).rejects.toThrow('EACCES: permission denied');
  });

  it('handles various directory types', async () => {
    const mockStat = { isDirectory: () => true };
    (fs.promises.stat as any).mockResolvedValue(mockStat);

    await expect(isDirectory('/usr/bin')).resolves.toBe(true);
    await expect(isDirectory('/tmp')).resolves.toBe(true);
    await expect(isDirectory('node_modules')).resolves.toBe(true);

    expect(fs.promises.stat).toHaveBeenCalledTimes(3);
  });

  it('handles various file types', async () => {
    const mockStat = { isDirectory: () => false };
    (fs.promises.stat as any).mockResolvedValue(mockStat);

    await expect(isDirectory('/etc/passwd')).resolves.toBe(false);
    await expect(isDirectory('package.json')).resolves.toBe(false);
    await expect(isDirectory('./README.md')).resolves.toBe(false);

    expect(fs.promises.stat).toHaveBeenCalledTimes(3);
  });
});