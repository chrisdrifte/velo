import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs/promises';
import { writeFile } from './writeFile.js';

vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('writeFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create parent directory and write file with default encoding', async () => {
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue();

    await writeFile('/test/path/file.txt', 'test content');

    expect(mockFs.mkdir).toHaveBeenCalledWith('/test/path', { recursive: true });
    expect(mockFs.writeFile).toHaveBeenCalledWith('/test/path/file.txt', 'test content', {
      encoding: 'utf8',
      mode: undefined,
    });
  });

  it('should write file with custom encoding and mode', async () => {
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue();

    await writeFile('/test/file.txt', 'test content', { encoding: 'ascii', mode: 0o755 });

    expect(mockFs.writeFile).toHaveBeenCalledWith('/test/file.txt', 'test content', {
      encoding: 'ascii',
      mode: 0o755,
    });
  });

  it('should handle Buffer data', async () => {
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue();

    const buffer = Buffer.from('test content');
    await writeFile('/test/file.bin', buffer);

    expect(mockFs.writeFile).toHaveBeenCalledWith('/test/file.bin', buffer, {
      encoding: 'utf8',
      mode: undefined,
    });
  });

  it('should handle root directory path', async () => {
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue();

    await writeFile('/file.txt', 'test content');

    expect(mockFs.mkdir).toHaveBeenCalledWith('/', { recursive: true });
  });
});