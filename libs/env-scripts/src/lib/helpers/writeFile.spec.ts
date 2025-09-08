import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { writeFile } from './writeFile.js';

vi.mock('node:fs/promises');
vi.mock('node:path');

describe('writeFile', () => {
  const mockFs = vi.mocked(fs);
  const mockPath = vi.mocked(path);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates parent directory and writes file', async () => {
    const filePath = '/some/path/file.txt';
    const data = 'test content';
    const parentDir = '/some/path';

    mockPath.dirname.mockReturnValue(parentDir);
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue();

    await writeFile(filePath, data);

    expect(mockPath.dirname).toHaveBeenCalledWith(filePath);
    expect(mockFs.mkdir).toHaveBeenCalledWith(parentDir, { recursive: true });
    expect(mockFs.writeFile).toHaveBeenCalledWith(filePath, data, undefined);
  });

  it('writes file with custom options', async () => {
    const filePath = '/some/path/file.txt';
    const data = Buffer.from('test buffer');
    const options = { mode: 0o644 };
    const parentDir = '/some/path';

    mockPath.dirname.mockReturnValue(parentDir);
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue();

    await writeFile(filePath, data, options);

    expect(mockPath.dirname).toHaveBeenCalledWith(filePath);
    expect(mockFs.mkdir).toHaveBeenCalledWith(parentDir, { recursive: true });
    expect(mockFs.writeFile).toHaveBeenCalledWith(filePath, data, options);
  });

  it('propagates mkdir errors', async () => {
    const filePath = '/some/path/file.txt';
    const data = 'test content';
    const error = new Error('Permission denied');

    mockPath.dirname.mockReturnValue('/some/path');
    mockFs.mkdir.mockRejectedValue(error);

    await expect(writeFile(filePath, data)).rejects.toThrow('Permission denied');
    expect(mockFs.writeFile).not.toHaveBeenCalled();
  });

  it('propagates writeFile errors', async () => {
    const filePath = '/some/path/file.txt';
    const data = 'test content';
    const error = new Error('Disk full');

    mockPath.dirname.mockReturnValue('/some/path');
    mockFs.mkdir.mockResolvedValue(undefined);
    mockFs.writeFile.mockRejectedValue(error);

    await expect(writeFile(filePath, data)).rejects.toThrow('Disk full');
  });
});