import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readDir } from './readDir.js';
import fs from 'node:fs';
import path from 'node:path';

// Mock the fs and path modules
vi.mock('node:fs', () => ({
  default: {
    promises: {
      readdir: vi.fn()
    }
  }
}));

vi.mock('node:path', () => ({
  default: {
    join: vi.fn()
  }
}));

describe('readDir', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set up path.join to behave like the real implementation
    (path.join as any).mockImplementation((...args: string[]) => args.join('/'));
  });

  it('reads directory contents and returns full paths', async () => {
    const mockFiles = ['file1.txt', 'file2.js', 'subdirectory'];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('/test/directory');

    expect(fs.promises.readdir).toHaveBeenCalledWith('/test/directory');
    expect(path.join).toHaveBeenCalledTimes(3);
    expect(path.join).toHaveBeenCalledWith('/test/directory', 'file1.txt');
    expect(path.join).toHaveBeenCalledWith('/test/directory', 'file2.js');
    expect(path.join).toHaveBeenCalledWith('/test/directory', 'subdirectory');
    expect(result).toEqual([
      '/test/directory/file1.txt',
      '/test/directory/file2.js',
      '/test/directory/subdirectory'
    ]);
  });

  it('handles empty directory', async () => {
    (fs.promises.readdir as any).mockResolvedValue([]);

    const result = await readDir('/empty/directory');

    expect(fs.promises.readdir).toHaveBeenCalledWith('/empty/directory');
    expect(result).toEqual([]);
    expect(path.join).not.toHaveBeenCalled();
  });

  it('handles single file in directory', async () => {
    const mockFiles = ['lonely-file.txt'];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('/single/file');

    expect(result).toEqual(['/single/file/lonely-file.txt']);
  });

  it('handles absolute paths', async () => {
    const mockFiles = ['config.json', 'logs'];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('/usr/local/bin');

    expect(fs.promises.readdir).toHaveBeenCalledWith('/usr/local/bin');
    expect(result).toEqual([
      '/usr/local/bin/config.json',
      '/usr/local/bin/logs'
    ]);
  });

  it('handles relative paths', async () => {
    const mockFiles = ['src', 'test', 'package.json'];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('./project');

    expect(fs.promises.readdir).toHaveBeenCalledWith('./project');
    expect(result).toEqual([
      './project/src',
      './project/test',
      './project/package.json'
    ]);
  });

  it('handles files with special characters', async () => {
    const mockFiles = ['file with spaces.txt', 'file-with-dashes.js', 'file_with_underscores.md'];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('/special/chars');

    expect(result).toEqual([
      '/special/chars/file with spaces.txt',
      '/special/chars/file-with-dashes.js',
      '/special/chars/file_with_underscores.md'
    ]);
  });

  it('handles hidden files and directories', async () => {
    const mockFiles = ['.hidden-file', '.hidden-dir', 'visible-file.txt'];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('/with/hidden');

    expect(result).toEqual([
      '/with/hidden/.hidden-file',
      '/with/hidden/.hidden-dir',
      '/with/hidden/visible-file.txt'
    ]);
  });

  it('throws error when directory cannot be read', async () => {
    const readdirError = new Error('ENOENT: no such file or directory');
    (fs.promises.readdir as any).mockRejectedValue(readdirError);

    await expect(readDir('/nonexistent/directory')).rejects.toThrow('ENOENT: no such file or directory');
  });

  it('throws error when permission is denied', async () => {
    const permissionError = new Error('EACCES: permission denied');
    (fs.promises.readdir as any).mockRejectedValue(permissionError);

    await expect(readDir('/protected/directory')).rejects.toThrow('EACCES: permission denied');
  });

  it('handles various file extensions', async () => {
    const mockFiles = [
      'component.tsx',
      'styles.css',
      'data.json',
      'script.sh',
      'README.md',
      'config.yml'
    ];
    (fs.promises.readdir as any).mockResolvedValue(mockFiles);

    const result = await readDir('/mixed/types');

    expect(result).toHaveLength(6);
    expect(result).toContain('/mixed/types/component.tsx');
    expect(result).toContain('/mixed/types/styles.css');
    expect(result).toContain('/mixed/types/data.json');
    expect(result).toContain('/mixed/types/script.sh');
    expect(result).toContain('/mixed/types/README.md');
    expect(result).toContain('/mixed/types/config.yml');
  });
});