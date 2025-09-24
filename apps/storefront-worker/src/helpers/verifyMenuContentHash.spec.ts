import { describe, expect, it } from 'vitest';
import { verifyMenuContentHash } from './verifyMenuContentHash';

describe('verifyMenuContentHash', () => {
  it('should return true for matching content hash', async () => {
    const inputs = {
      slug: 'test-menu',
      name: 'Test Menu',
      items: [{ id: '1', label: 'Test', url: '/test' }],
    };

    // Pre-computed hash for the above input
    const expectedHash = await import('@velo/helpers').then(({ sha256Hex, stableStringify }) =>
      sha256Hex(stableStringify(inputs))
    );

    const result = await verifyMenuContentHash(inputs, expectedHash);
    expect(result).toBe(true);
  });

  it('should return false for mismatched content hash', async () => {
    const inputs = {
      slug: 'test-menu',
      name: 'Test Menu',
      items: [{ id: '1', label: 'Test', url: '/test' }],
    };

    const wrongHash = 'a'.repeat(64); // Invalid hash

    const result = await verifyMenuContentHash(inputs, wrongHash);
    expect(result).toBe(false);
  });
});