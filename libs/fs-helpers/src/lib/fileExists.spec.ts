import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import { fileExists } from './fileExists.js';

vi.mock('node:fs');

const mockFs = vi.mocked(fs);

describe('fileExists', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return true when file exists', () => {
    mockFs.existsSync.mockReturnValue(true);

    const result = fileExists('/test/file.txt');

    expect(result).toBe(true);
    expect(mockFs.existsSync).toHaveBeenCalledWith('/test/file.txt');
  });

  it('should return false when file does not exist', () => {
    mockFs.existsSync.mockReturnValue(false);

    const result = fileExists('/nonexistent/file.txt');

    expect(result).toBe(false);
    expect(mockFs.existsSync).toHaveBeenCalledWith('/nonexistent/file.txt');
  });

  it('should handle directory paths', () => {
    mockFs.existsSync.mockReturnValue(true);

    const result = fileExists('/test/dir');

    expect(result).toBe(true);
  });
});