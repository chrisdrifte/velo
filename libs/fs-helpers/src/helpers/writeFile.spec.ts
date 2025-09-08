import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import { writeFile } from './writeFile.js';

// Mock the fs module
vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('writeFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create parent directory and write file with default options', async () => {
    const filePath = '/test/path/file.txt';
    const data = 'test content';

    await writeFile(filePath, data);

    expect(mockFs.mkdir).toHaveBeenCalledWith(
      path.dirname(filePath),
      { recursive: true }
    );
    expect(mockFs.writeFile).toHaveBeenCalledWith(
      filePath,
      data,
      { encoding: 'utf8', mode: undefined, flag: 'w' }
    );
  });

  it('should write file with custom encoding', async () => {
    const filePath = '/test/file.txt';
    const data = 'test content';

    await writeFile(filePath, data, { encoding: 'ascii' });

    expect(mockFs.writeFile).toHaveBeenCalledWith(
      filePath,
      data,
      { encoding: 'ascii', mode: undefined, flag: 'w' }
    );
  });

  it('should write file with custom mode', async () => {
    const filePath = '/test/file.txt';
    const data = 'test content';

    await writeFile(filePath, data, { mode: 0o755 });

    expect(mockFs.writeFile).toHaveBeenCalledWith(
      filePath,
      data,
      { encoding: 'utf8', mode: 0o755, flag: 'w' }
    );
  });

  it('should write file with custom flag', async () => {
    const filePath = '/test/file.txt';
    const data = 'test content';

    await writeFile(filePath, data, { flag: 'a' });

    expect(mockFs.writeFile).toHaveBeenCalledWith(
      filePath,
      data,
      { encoding: 'utf8', mode: undefined, flag: 'a' }
    );
  });

  it('should handle Buffer data', async () => {
    const filePath = '/test/file.txt';
    const data = Buffer.from('test content');

    await writeFile(filePath, data);

    expect(mockFs.writeFile).toHaveBeenCalledWith(
      filePath,
      data,
      { encoding: 'utf8', mode: undefined, flag: 'w' }
    );
  });
});