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

  it('returns empty object when file cannot be read', async () => {
    (fs.promises.readFile as any).mockRejectedValue(new Error('File not found'));

    const result = await readJsonFile('/nonexistent/file.json');

    expect(result).toEqual({});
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

  it('parses valid JSON content correctly', async () => {
    const testCases = [
      { content: '{}', expected: {} },
      { content: '{"name": "test"}', expected: { name: 'test' } },
      { content: '[1, 2, 3]', expected: [1, 2, 3] },
      { content: 'null', expected: null },
      { content: 'true', expected: true },
      { content: '"string"', expected: 'string' }
    ];

    for (const testCase of testCases) {
      (fs.promises.readFile as any).mockResolvedValue(testCase.content);
      const result = await readJsonFile('/path/to/file.json');
      expect(result).toEqual(testCase.expected);
    }
  });
});