import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { findMonorepoRoot } from './findMonorepoRoot.js';
import { fileExists } from './fileExists.js';

vi.mock('./fileExists.js');

const mockFileExists = vi.mocked(fileExists);

describe('findMonorepoRoot', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should find nx.json in current directory', () => {
    mockFileExists.mockReturnValue(true);

    const result = findMonorepoRoot('/test/project');

    expect(result).toBe('/test/project');
    expect(mockFileExists).toHaveBeenCalledWith('/test/project/nx.json');
  });

  it('should find nx.json in parent directory', () => {
    mockFileExists
      .mockReturnValueOnce(false) // /deep/nested/path/nx.json
      .mockReturnValueOnce(false) // /deep/nested/nx.json
      .mockReturnValueOnce(true);  // /deep/nx.json

    const result = findMonorepoRoot('/deep/nested/path');

    expect(result).toBe('/deep');
    expect(mockFileExists).toHaveBeenCalledWith('/deep/nested/path/nx.json');
    expect(mockFileExists).toHaveBeenCalledWith('/deep/nested/nx.json');
    expect(mockFileExists).toHaveBeenCalledWith('/deep/nx.json');
  });

  it('should find nx.json at filesystem root', () => {
    mockFileExists
      .mockReturnValueOnce(false) // /project/nx.json
      .mockReturnValueOnce(true);  // /nx.json

    const result = findMonorepoRoot('/project');

    expect(result).toBe('/');
    expect(mockFileExists).toHaveBeenCalledTimes(2);
  });

  it('should throw error when nx.json not found', () => {
    mockFileExists.mockReturnValue(false);

    expect(() => findMonorepoRoot('/no/nx/here')).toThrow(
      'Could not find monorepo root (nx.json) starting from: /no/nx/here'
    );
  });

  it('should handle relative paths by converting them', () => {
    mockFileExists.mockReturnValue(true);

    const result = findMonorepoRoot('relative/path');

    expect(result).toBe('relative/path');
  });

  it('should handle paths with trailing slashes', () => {
    mockFileExists.mockReturnValue(true);

    const result = findMonorepoRoot('/test/path/');

    expect(result).toBe('/test/path/');
  });
});