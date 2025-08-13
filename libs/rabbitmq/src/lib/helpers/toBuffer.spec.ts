import { describe, expect, it } from 'vitest';

import { toBuffer } from './toBuffer.js';

describe('toBuffer', () => {
  it('converts a plain object to a Buffer containing its JSON string', () => {
    const input = { hello: 'world' };
    const buf = toBuffer(input);

    expect(buf).toBeInstanceOf(Buffer);
    expect(buf.toString('utf8')).toBe(JSON.stringify(input));
  });

  it('converts null to Buffer with "null"', () => {
    const buf = toBuffer(null);
    expect(buf.toString('utf8')).toBe('null');
  });

  it('handles numbers correctly', () => {
    const buf = toBuffer(42);
    expect(buf.toString('utf8')).toBe('42');
  });

  it('handles strings correctly (quotes included)', () => {
    const buf = toBuffer('abc');
    // JSON.stringify("abc") -> "\"abc\""
    expect(buf.toString('utf8')).toBe('"abc"');
  });
});
