import { describe, it, expect, vi, beforeEach } from 'vitest';
import { writeFile } from './writeFile.js';
import fs from 'node:fs/promises';
import path from 'node:path';

// Mock the fs and path modules
vi.mock('node:fs/promises', () => ({
  default: {
    mkdir: vi.fn(),
    writeFile: vi.fn()
  }
}));

vi.mock('node:path', () => ({
  default: {
    dirname: vi.fn()
  }
}));

describe('writeFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates parent directory and writes file', async () => {
    (path.dirname as any).mockReturnValue('/test/directory');
    (fs.mkdir as any).mockResolvedValue(undefined);
    (fs.writeFile as any).mockResolvedValue(undefined);

    await writeFile('/test/directory/file.txt', 'Hello, World!');

    expect(path.dirname).toHaveBeenCalledWith('/test/directory/file.txt');
    expect(fs.mkdir).toHaveBeenCalledWith('/test/directory', { recursive: true });
    expect(fs.writeFile).toHaveBeenCalledWith('/test/directory/file.txt', 'Hello, World!', 'utf-8');
  });

  it('handles nested directory creation', async () => {
    (path.dirname as any).mockReturnValue('/very/deep/nested/path');
    (fs.mkdir as any).mockResolvedValue(undefined);
    (fs.writeFile as any).mockResolvedValue(undefined);

    await writeFile('/very/deep/nested/path/file.js', 'const x = 1;');

    expect(fs.mkdir).toHaveBeenCalledWith('/very/deep/nested/path', { recursive: true });
    expect(fs.writeFile).toHaveBeenCalledWith('/very/deep/nested/path/file.js', 'const x = 1;', 'utf-8');
  });

  it('handles empty content', async () => {
    (path.dirname as any).mockReturnValue('/test');
    (fs.mkdir as any).mockResolvedValue(undefined);
    (fs.writeFile as any).mockResolvedValue(undefined);

    await writeFile('/test/empty.txt', '');

    expect(fs.writeFile).toHaveBeenCalledWith('/test/empty.txt', '', 'utf-8');
  });

  it('propagates mkdir errors', async () => {
    const mkdirError = new Error('Permission denied');
    (path.dirname as any).mockReturnValue('/protected');
    (fs.mkdir as any).mockRejectedValue(mkdirError);

    await expect(writeFile('/protected/file.txt', 'content')).rejects.toThrow('Permission denied');
    expect(fs.writeFile).not.toHaveBeenCalled();
  });

  it('propagates writeFile errors', async () => {
    const writeError = new Error('Disk full');
    (path.dirname as any).mockReturnValue('/test');
    (fs.mkdir as any).mockResolvedValue(undefined);
    (fs.writeFile as any).mockRejectedValue(writeError);

    await expect(writeFile('/test/file.txt', 'content')).rejects.toThrow('Disk full');
  });

  it('handles various file extensions', async () => {
    (path.dirname as any).mockReturnValue('/output');
    (fs.mkdir as any).mockResolvedValue(undefined);
    (fs.writeFile as any).mockResolvedValue(undefined);

    await writeFile('/output/component.tsx', '<div>Hello</div>');
    await writeFile('/output/styles.css', 'body { margin: 0; }');
    await writeFile('/output/data.json', '{"key": "value"}');

    expect(fs.writeFile).toHaveBeenCalledTimes(3);
    expect(fs.writeFile).toHaveBeenNthCalledWith(1, '/output/component.tsx', '<div>Hello</div>', 'utf-8');
    expect(fs.writeFile).toHaveBeenNthCalledWith(2, '/output/styles.css', 'body { margin: 0; }', 'utf-8');
    expect(fs.writeFile).toHaveBeenNthCalledWith(3, '/output/data.json', '{"key": "value"}', 'utf-8');
  });

  it('handles special characters in content', async () => {
    (path.dirname as any).mockReturnValue('/test');
    (fs.mkdir as any).mockResolvedValue(undefined);
    (fs.writeFile as any).mockResolvedValue(undefined);

    const specialContent = '中文 émojis 🎉 "quotes" & symbols';
    await writeFile('/test/special.txt', specialContent);

    expect(fs.writeFile).toHaveBeenCalledWith('/test/special.txt', specialContent, 'utf-8');
  });
});