import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { fileExists, fileExistsAsync } from './fileExists.js';

// Mock the fs module
vi.mock('node:fs');

const mockFs = vi.mocked(fs);

describe('fileExists', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return true when file exists', () => {
    const filePath = '/test/file.txt';
    mockFs.existsSync.mockReturnValue(true);

    const result = fileExists(filePath);

    expect(mockFs.existsSync).toHaveBeenCalledWith(filePath);
    expect(result).toBe(true);
  });

  it('should return false when file does not exist', () => {
    const filePath = '/test/nonexistent.txt';
    mockFs.existsSync.mockReturnValue(false);

    const result = fileExists(filePath);

    expect(mockFs.existsSync).toHaveBeenCalledWith(filePath);
    expect(result).toBe(false);
  });
});

describe('fileExistsAsync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return true when file exists', async () => {
    const filePath = '/test/file.txt';
    mockFs.promises.access = vi.fn().mockResolvedValue(undefined);

    const result = await fileExistsAsync(filePath);

    expect(mockFs.promises.access).toHaveBeenCalledWith(filePath);
    expect(result).toBe(true);
  });

  it('should return false when file does not exist', async () => {
    const filePath = '/test/nonexistent.txt';
    const error = new Error('File not found');
    mockFs.promises.access = vi.fn().mockRejectedValue(error);

    const result = await fileExistsAsync(filePath);

    expect(mockFs.promises.access).toHaveBeenCalledWith(filePath);
    expect(result).toBe(false);
  });
});