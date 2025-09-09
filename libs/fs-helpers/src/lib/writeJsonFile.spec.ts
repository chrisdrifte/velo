import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { writeJsonFile } from './writeJsonFile.js';
import { writeFile } from './writeFile.js';

vi.mock('./writeFile.js');

const mockWriteFile = vi.mocked(writeFile);

describe('writeJsonFile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should stringify and write JSON data', async () => {
    const data = { test: 'value', number: 42, nested: { prop: true } };
    const expectedJson = JSON.stringify(data, null, 2);

    await writeJsonFile('/test/file.json', data);

    expect(mockWriteFile).toHaveBeenCalledWith('/test/file.json', expectedJson, { encoding: 'utf8' });
  });

  it('should handle arrays', async () => {
    const data = [1, 2, 3, { item: 'test' }];
    const expectedJson = JSON.stringify(data, null, 2);

    await writeJsonFile('/test/array.json', data);

    expect(mockWriteFile).toHaveBeenCalledWith('/test/array.json', expectedJson, { encoding: 'utf8' });
  });

  it('should handle primitive values', async () => {
    await writeJsonFile('/test/string.json', 'simple string');
    expect(mockWriteFile).toHaveBeenCalledWith('/test/string.json', '"simple string"', { encoding: 'utf8' });

    await writeJsonFile('/test/number.json', 42);
    expect(mockWriteFile).toHaveBeenCalledWith('/test/number.json', '42', { encoding: 'utf8' });

    await writeJsonFile('/test/boolean.json', true);
    expect(mockWriteFile).toHaveBeenCalledWith('/test/boolean.json', 'true', { encoding: 'utf8' });
  });

  it('should handle null and undefined', async () => {
    await writeJsonFile('/test/null.json', null);
    expect(mockWriteFile).toHaveBeenCalledWith('/test/null.json', 'null', { encoding: 'utf8' });

    vi.clearAllMocks();

    await writeJsonFile('/test/undefined.json', undefined);
    expect(mockWriteFile).toHaveBeenCalledWith('/test/undefined.json', undefined, { encoding: 'utf8' });
  });
});