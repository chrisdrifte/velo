import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readJsonFile } from './readJsonFile.js';
import fs from 'node:fs';

// Mock the fs module
vi.mock('node:fs', () => ({
  default: {
    promises: {
      readFile: vi.fn()
    }
  }
}));

describe('readJsonFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reads and parses valid JSON file', async () => {
    const jsonContent = '{"name": "test", "version": "1.0.0"}';
    (fs.promises.readFile as any).mockResolvedValue(jsonContent);

    const result = await readJsonFile('/path/to/file.json');

    expect(fs.promises.readFile).toHaveBeenCalledWith('/path/to/file.json', 'utf8');
    expect(result).toEqual({ name: 'test', version: '1.0.0' });
  });

  it('returns empty object when file cannot be read', async () => {
    (fs.promises.readFile as any).mockRejectedValue(new Error('File not found'));

    const result = await readJsonFile('/nonexistent/file.json');

    expect(result).toEqual({});
  });

  it('handles empty JSON object', async () => {
    (fs.promises.readFile as any).mockResolvedValue('{}');

    const result = await readJsonFile('/path/to/empty.json');

    expect(result).toEqual({});
  });

  it('handles JSON array', async () => {
    const jsonContent = '[1, 2, 3]';
    (fs.promises.readFile as any).mockResolvedValue(jsonContent);

    const result = await readJsonFile('/path/to/array.json');

    expect(result).toEqual([1, 2, 3]);
  });

  it('handles nested JSON objects', async () => {
    const jsonContent = '{"user": {"name": "John", "settings": {"theme": "dark"}}}';
    (fs.promises.readFile as any).mockResolvedValue(jsonContent);

    const result = await readJsonFile('/path/to/nested.json');

    expect(result).toEqual({
      user: {
        name: 'John',
        settings: {
          theme: 'dark'
        }
      }
    });
  });

  it('handles various file read errors gracefully', async () => {
    const errors = [
      new Error('ENOENT: no such file or directory'),
      new Error('EACCES: permission denied'),
      new Error('EISDIR: illegal operation on a directory')
    ];

    for (const error of errors) {
      (fs.promises.readFile as any).mockRejectedValue(error);
      const result = await readJsonFile('/path/to/file.json');
      expect(result).toEqual({});
    }
  });

  it('throws error for invalid JSON syntax', async () => {
    const invalidJson = '{"name": "test", invalid}';
    (fs.promises.readFile as any).mockResolvedValue(invalidJson);

    await expect(readJsonFile('/path/to/invalid.json')).rejects.toThrow();
  });

  it('handles JSON with special characters', async () => {
    const jsonContent = '{"message": "Hello 世界 🌍", "emoji": "😀"}';
    (fs.promises.readFile as any).mockResolvedValue(jsonContent);

    const result = await readJsonFile('/path/to/unicode.json');

    expect(result).toEqual({
      message: 'Hello 世界 🌍',
      emoji: '😀'
    });
  });

  it('handles null and primitive values', async () => {
    const testCases = [
      { content: 'null', expected: null },
      { content: 'true', expected: true },
      { content: 'false', expected: false },
      { content: '42', expected: 42 },
      { content: '"string"', expected: 'string' }
    ];

    for (const testCase of testCases) {
      (fs.promises.readFile as any).mockResolvedValue(testCase.content);
      const result = await readJsonFile('/path/to/file.json');
      expect(result).toBe(testCase.expected);
    }
  });

  it('handles different file paths', async () => {
    (fs.promises.readFile as any).mockResolvedValue('{}');

    await readJsonFile('/absolute/path/config.json');
    await readJsonFile('./relative/path/data.json');
    await readJsonFile('../parent/settings.json');

    expect(fs.promises.readFile).toHaveBeenCalledTimes(3);
    expect(fs.promises.readFile).toHaveBeenNthCalledWith(1, '/absolute/path/config.json', 'utf8');
    expect(fs.promises.readFile).toHaveBeenNthCalledWith(2, './relative/path/data.json', 'utf8');
    expect(fs.promises.readFile).toHaveBeenNthCalledWith(3, '../parent/settings.json', 'utf8');
  });
});