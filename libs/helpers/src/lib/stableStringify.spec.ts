import { describe, expect, it } from 'vitest';

import { stableStringify } from './stableStringify.js';

describe('stableStringify (deep key sorting for plain objects)', () => {
  it('produces identical output for objects that differ only by top-level key order', () => {
    const a = { b: 2, a: 1 };
    const b = { a: 1, b: 2 };

    expect(stableStringify(a)).toBe(stableStringify(b));
  });

  it('deep-sorts nested objects', () => {
    const a = { z: { b: 2, a: 1 }, a: 0 };
    const b = { a: 0, z: { a: 1, b: 2 } };

    expect(stableStringify(a)).toBe(stableStringify(b));
  });

  it('does not reorder arrays, but still sorts any object elements inside arrays', () => {
    const a = {
      list: [
        { b: 2, a: 1 },
        { d: 4, c: 3 },
      ],
      n: 1,
    };
    const b = {
      n: 1,
      list: [
        { a: 1, b: 2 },
        { c: 3, d: 4 },
      ],
    };

    const sa = stableStringify(a);
    const sb = stableStringify(b);

    expect(sa).toBe(sb);

    // Verify array order preserved (first element remains first)
    const parsed = JSON.parse(sa);
    expect(Array.isArray(parsed.list)).toBe(true);
    expect(Object.keys(parsed.list[0])).toEqual(['a', 'b']); // keys sorted inside the object element
  });

  it('matches JSON.stringify when object keys are already sorted', () => {
    const obj = { a: 1, b: 2, c: { a: 1, b: 2 } };
    expect(stableStringify(obj)).toBe(JSON.stringify(obj));
  });

  it('handles primitives and null like JSON.stringify', () => {
    expect(stableStringify(null)).toBe('null');
    expect(stableStringify(42)).toBe('42');
    expect(stableStringify('hi')).toBe('"hi"');
    expect(stableStringify(true)).toBe('true');
  });

  it('does not mutate the original input object', () => {
    const original = { z: { b: 2, a: 1 }, a: 0 };
    const snapshot = JSON.parse(JSON.stringify(original)); // structural clone

    // Call function (should not mutate)
    void stableStringify(original);

    expect(original).toEqual(snapshot);
  });

  it('throws on circular structures (same as JSON.stringify behavior)', () => {
    const a: any = { x: 1 };
    a.self = a; // circular

    expect(() => stableStringify(a)).toThrow(
      new TypeError('Converting circular structure to JSON')
    );
  });

  it('ignores non-plain objects similar to JSON.stringify (e.g., Dates become ISO strings)', () => {
    const obj = { when: new Date('2020-01-02T03:04:05.000Z') };
    // JSON.stringify(date) yields ISO string; stableStringify should mirror that
    expect(stableStringify(obj)).toBe(JSON.stringify(obj));
  });
});
