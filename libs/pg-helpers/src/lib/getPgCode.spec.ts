import { describe, expect, it } from 'vitest';

import { getPgCode } from './getPgCode.js';

describe('getPgCode', () => {
  it('returns code from error object', () => {
    const error = { code: '23505' };
    expect(getPgCode(error)).toBe('23505');
  });

  it('returns code from driverError when present', () => {
    const error = { driverError: { code: '23503' } };
    expect(getPgCode(error)).toBe('23503');
  });

  it('prioritizes top-level code over driverError code', () => {
    const error = { code: '23505', driverError: { code: '23503' } };
    expect(getPgCode(error)).toBe('23505');
  });

  it('returns undefined for null input', () => {
    expect(getPgCode(null)).toBeUndefined();
  });

  it('returns undefined for undefined input', () => {
    expect(getPgCode(undefined)).toBeUndefined();
  });

  it('returns undefined for object without code properties', () => {
    const error = { message: 'some error' };
    expect(getPgCode(error)).toBeUndefined();
  });

  it('returns undefined for primitive values', () => {
    expect(getPgCode('string')).toBeUndefined();
    expect(getPgCode(123)).toBeUndefined();
    expect(getPgCode(true)).toBeUndefined();
  });

  it('handles empty driverError object', () => {
    const error = { driverError: {} };
    expect(getPgCode(error)).toBeUndefined();
  });
});