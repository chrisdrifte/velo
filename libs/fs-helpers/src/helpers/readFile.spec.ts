import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs/promises';
import { readFile } from './readFile.js';

// Mock the fs module
vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('readFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should read file with default UTF-8 encoding', async () => {
    const filePath = '/test/file.txt';
    const expectedContent = 'test content';
    
    mockFs.readFile.mockResolvedValue(expectedContent);

    const result = await readFile(filePath);

    expect(mockFs.readFile).toHaveBeenCalledWith(filePath, 'utf8');
    expect(result).toBe(expectedContent);
  });

  it('should read file with custom encoding', async () => {
    const filePath = '/test/file.txt';
    const expectedContent = 'test content';
    
    mockFs.readFile.mockResolvedValue(expectedContent);

    const result = await readFile(filePath, { encoding: 'ascii' });

    expect(mockFs.readFile).toHaveBeenCalledWith(filePath, 'ascii');
    expect(result).toBe(expectedContent);
  });

  it('should propagate errors from fs.readFile', async () => {
    const filePath = '/test/nonexistent.txt';
    const error = new Error('File not found');
    
    mockFs.readFile.mockRejectedValue(error);

    await expect(readFile(filePath)).rejects.toThrow(error);
  });
});