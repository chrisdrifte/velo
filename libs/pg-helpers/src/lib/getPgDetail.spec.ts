import { describe, expect, it } from 'vitest';

import { getPgDetail } from './getPgDetail.js';

describe('getPgDetail', () => {
  it('returns detail from error object', () => {
    const error = { detail: 'Key (email)=(test@example.com) already exists.' };
    expect(getPgDetail(error)).toBe('Key (email)=(test@example.com) already exists.');
  });

  it('returns detail from driverError when present', () => {
    const error = { driverError: { detail: 'Foreign key violation' } };
    expect(getPgDetail(error)).toBe('Foreign key violation');
  });

  it('prioritizes top-level detail over driverError detail', () => {
    const error = { 
      detail: 'Top level detail', 
      driverError: { detail: 'Driver error detail' } 
    };
    expect(getPgDetail(error)).toBe('Top level detail');
  });

  it('returns empty string for null input', () => {
    expect(getPgDetail(null)).toBe('');
  });

  it('returns empty string for undefined input', () => {
    expect(getPgDetail(undefined)).toBe('');
  });

  it('returns empty string for object without detail properties', () => {
    const error = { code: '23505', message: 'some error' };
    expect(getPgDetail(error)).toBe('');
  });

  it('returns empty string for primitive values', () => {
    expect(getPgDetail('string')).toBe('');
    expect(getPgDetail(123)).toBe('');
    expect(getPgDetail(true)).toBe('');
  });

  it('handles empty driverError object', () => {
    const error = { driverError: {} };
    expect(getPgDetail(error)).toBe('');
  });

  it('handles undefined properties explicitly', () => {
    const error = { detail: undefined, driverError: { detail: undefined } };
    expect(getPgDetail(error)).toBe('');
  });
});