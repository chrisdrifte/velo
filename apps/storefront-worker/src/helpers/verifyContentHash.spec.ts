import { describe, expect, it } from 'vitest';
import { sha256Hex, stableStringify } from '@velo/helpers';

import { verifyContentHash } from './verifyContentHash.js';

async function expectedHash(input: {
  name: string;
  data: Record<string, unknown>;
  routes: unknown[];
}) {
  const canonical = stableStringify(input);
  return sha256Hex(canonical);
}

describe('verifyContentHash', () => {
  it('returns true when the hash matches', async () => {
    const inputs = {
      name: 'About Us',
      data: {
        content: [
          { type: 'HeadingBlock', props: { children: 'Hello', id: 'h1' } },
        ],
        root: {},
      },
      routes: [{ language: 'en-GB', path: '/About' }],
    };

    const hash = await expectedHash(inputs);
    await expect(verifyContentHash(inputs, hash)).resolves.toBe(true);
  });

  it('returns false when the hash does not match', async () => {
    const inputs = {
      name: 'About Us',
      data: {
        content: [
          { type: 'HeadingBlock', props: { children: 'Hello', id: 'h1' } },
        ],
        root: {},
      },
      routes: [{ language: 'en-GB', path: '/About' }],
    };

    const wrongHash = '0'.repeat(64);
    await expect(verifyContentHash(inputs, wrongHash)).resolves.toBe(false);
  });

  it('is stable for object key reordering (stableStringify sorts object keys)', async () => {
    const a = {
      name: 'About Us',
      data: { b: 2, a: 1, nested: { y: 2, x: 1 } },
      routes: [{ language: 'en-GB', path: '/About' }],
    };
    const b = {
      name: 'About Us',
      data: { nested: { x: 1, y: 2 }, a: 1, b: 2 }, // same values, different key order
      routes: [{ language: 'en-GB', path: '/About' }],
    };

    const hashA = await expectedHash(a);
    const hashB = await expectedHash(b);

    expect(hashA).toBe(hashB);
    await expect(verifyContentHash(a, hashB)).resolves.toBe(true);
  });

  it('treats array order as significant (arrays are not sorted)', async () => {
    const one = {
      name: 'About Us',
      data: { arr: [1, 2, 3] },
      routes: [{ language: 'en-GB', path: '/About' }],
    };
    const two = {
      name: 'About Us',
      data: { arr: [3, 2, 1] },
      routes: [{ language: 'en-GB', path: '/About' }],
    };

    const hashOne = await expectedHash(one);
    const hashTwo = await expectedHash(two);

    expect(hashOne).not.toBe(hashTwo);
    await expect(verifyContentHash(one, hashTwo)).resolves.toBe(false);
  });

  it('rejects when given circular structures (stableStringify throws)', async () => {
    const circ: Record<string, unknown> = { self: null as unknown };
    circ.self = circ;

    const inputs = {
      name: 'Circular',
      data: circ, // circular reference
      routes: [],
    };

    // verifyContentHash should reject (propagate the stringify error)
    await expect(
      verifyContentHash(inputs as any, 'irrelevant')
    ).rejects.toBeInstanceOf(TypeError);
  });
});
