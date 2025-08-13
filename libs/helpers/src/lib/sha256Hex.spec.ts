import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createHash } from 'crypto';
import { sha256Hex } from './sha256Hex.js';

vi.mock('crypto', () => ({
  createHash: vi.fn(() => ({
    update: vi.fn().mockReturnThis(),
    digest: vi.fn(() => 'mockedhashvalue1234567890abcdef'),
  })),
}));

describe('sha256Hex', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls crypto.createHash with sha256', () => {
    sha256Hex('hello');
    expect(createHash).toHaveBeenCalledWith('sha256');
  });

  it('returns the mocked digest value', () => {
    expect(sha256Hex('test')).toBe('mockedhashvalue1234567890abcdef');
  });

  it('passes the input to update()', () => {
    sha256Hex('abc');
    const updateSpy = (createHash as any).mock.results.at(-1).value.update;
    expect(updateSpy).toHaveBeenCalledWith('abc');
  });
});
