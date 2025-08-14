// sha256Hex.test.ts
import { describe, expect, it } from 'vitest';

import { sha256Hex } from './sha256Hex.js';

// Standard test vectors + a couple UTF-8 cases
const cases = [
  {
    input: '',
    expected:
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  },
  {
    input: 'abc',
    expected:
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  },
  {
    input: 'hello',
    expected:
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  },
  {
    input: 'The quick brown fox jumps over the lazy dog',
    expected:
      'd7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592',
  },
  {
    input: 'The quick brown fox jumps over the lazy dog.',
    expected:
      'ef537f25c895bfa782526529a9b63d97aa631564d5d789c2b765448c8635fb6c',
  },
  {
    input: '💩',
    expected:
      '34722ef0267ceda14f0e2b756b83e85d6e79e458967895e72b07f87da7c0e275',
  },
  {
    input: 'mañana',
    expected:
      'f968682da39382523ffa34f7e9e8e84e337eacc30fa2e70435c8ed70e1ff0ff7',
  },
];

describe('sha256Hex', () => {
  for (const { input, expected } of cases) {
    it(`returns the correct hash for ${JSON.stringify(input)}`, async () => {
      await expect(sha256Hex(input)).resolves.toBe(expected);
    });
  }

  it('returns a 64-char lowercase hex string', async () => {
    const out = await sha256Hex('Mixed😀Á');
    expect(out).toMatch(/^[0-9a-f]{64}$/);
  });
});
