import { describe, it, expect } from 'vitest';
import { getPgConstraint } from './getPgConstraint.js';

describe('getPgConstraint', () => {
  it('returns constraint from error object directly', () => {
    const err = { constraint: 'unique_constraint_name' };
    expect(getPgConstraint(err)).toBe('unique_constraint_name');
  });

  it('returns constraint from driverError when not available directly', () => {
    const err = { 
      driverError: { constraint: 'fk_constraint_name' } 
    };
    expect(getPgConstraint(err)).toBe('fk_constraint_name');
  });

  it('prefers direct constraint over driverError constraint', () => {
    const err = { 
      constraint: 'direct_constraint',
      driverError: { constraint: 'driver_constraint' }
    };
    expect(getPgConstraint(err)).toBe('direct_constraint');
  });

  it('returns undefined when constraint is not available in either location', () => {
    const err = { code: 'some_code' };
    expect(getPgConstraint(err)).toBeUndefined();
  });

  it('returns undefined when passed null', () => {
    expect(getPgConstraint(null)).toBeUndefined();
  });

  it('returns undefined when passed undefined', () => {
    expect(getPgConstraint(undefined)).toBeUndefined();
  });

  it('handles empty object', () => {
    expect(getPgConstraint({})).toBeUndefined();
  });

  it('handles driverError without constraint property', () => {
    const err = { 
      driverError: { code: 'some_code' } 
    };
    expect(getPgConstraint(err)).toBeUndefined();
  });

  it('handles constraint with empty string value', () => {
    const err = { constraint: '' };
    expect(getPgConstraint(err)).toBe('');
  });

  it('handles driverError constraint with empty string value', () => {
    const err = { 
      driverError: { constraint: '' } 
    };
    expect(getPgConstraint(err)).toBe('');
  });

  it('handles primitive values gracefully', () => {
    expect(getPgConstraint('string')).toBeUndefined();
    expect(getPgConstraint(42)).toBeUndefined();
    expect(getPgConstraint(true)).toBeUndefined();
  });
});