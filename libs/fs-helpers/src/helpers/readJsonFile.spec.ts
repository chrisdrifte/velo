import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readJsonFile } from './readJsonFile.js';
import { readFile } from './readFile.js';

// Mock the readFile helper
vi.mock('./readFile.js');

const mockReadFile = vi.mocked(readFile);

describe('readJsonFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should read and parse valid JSON file', async () => {
    const filePath = '/test/data.json';
    const jsonData = { name: 'test', value: 42 };
    const jsonString = JSON.stringify(jsonData);
    
    mockReadFile.mockResolvedValue(jsonString);

    const result = await readJsonFile(filePath);

    expect(mockReadFile).toHaveBeenCalledWith(filePath);
    expect(result).toEqual(jsonData);
  });

  it('should return empty object when file cannot be read', async () => {
    const filePath = '/test/nonexistent.json';
    
    mockReadFile.mockRejectedValue(new Error('File not found'));

    const result = await readJsonFile(filePath);

    expect(result).toEqual({});
  });

  it('should return empty object when JSON is invalid', async () => {
    const filePath = '/test/invalid.json';
    const invalidJson = '{ invalid json }';
    
    mockReadFile.mockResolvedValue(invalidJson);

    const result = await readJsonFile(filePath);

    expect(result).toEqual({});
  });

  it('should support generic type parameter', async () => {
    interface TestData {
      id: number;
      name: string;
    }

    const filePath = '/test/typed.json';
    const testData: TestData = { id: 1, name: 'test' };
    const jsonString = JSON.stringify(testData);
    
    mockReadFile.mockResolvedValue(jsonString);

    const result = await readJsonFile<TestData>(filePath);

    expect(result).toEqual(testData);
    // TypeScript should infer the correct type
    expect(typeof result.id).toBe('number');
    expect(typeof result.name).toBe('string');
  });
});