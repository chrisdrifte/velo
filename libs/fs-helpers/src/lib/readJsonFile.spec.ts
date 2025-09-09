import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs/promises';
import { readJsonFile } from './readJsonFile.js';

vi.mock('node:fs/promises');

const mockFs = vi.mocked(fs);

describe('readJsonFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should read and parse valid JSON file', async () => {
    const jsonData = { test: 'value', number: 42 };
    mockFs.readFile.mockResolvedValue(JSON.stringify(jsonData));

    const result = await readJsonFile('/test/file.json');

    expect(result).toEqual(jsonData);
    expect(mockFs.readFile).toHaveBeenCalledWith('/test/file.json', 'utf8');
  });

  it('should return empty object when file cannot be read', async () => {
    mockFs.readFile.mockRejectedValue(new Error('ENOENT'));

    const result = await readJsonFile('/nonexistent/file.json');

    expect(result).toEqual({});
  });

  it('should return empty object when JSON is invalid', async () => {
    mockFs.readFile.mockResolvedValue('invalid json {');

    const result = await readJsonFile('/test/invalid.json');

    expect(result).toEqual({});
  });

  it('should work with typed generics', async () => {
    interface TestType {
      name: string;
      count: number;
    }
    
    const jsonData = { name: 'test', count: 5 };
    mockFs.readFile.mockResolvedValue(JSON.stringify(jsonData));

    const result = await readJsonFile<TestType>('/test/file.json');

    expect(result).toEqual(jsonData);
    // TypeScript compilation validates the type
  });

  it('should handle empty file', async () => {
    mockFs.readFile.mockResolvedValue('');

    const result = await readJsonFile('/test/empty.json');

    expect(result).toEqual({});
  });
});