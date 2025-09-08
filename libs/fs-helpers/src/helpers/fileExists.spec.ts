import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { fileExists } from './fileExists.js';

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