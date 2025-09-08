import { describe, it, expect } from 'vitest';
import { hasLeadingSlash } from './path.validator.js';

describe('hasLeadingSlash', () => {
  it('returns true for strings starting with forward slash', () => {
    expect(hasLeadingSlash('/')).toBe(true);
    expect(hasLeadingSlash('/path')).toBe(true);
    expect(hasLeadingSlash('/path/to/resource')).toBe(true);
    expect(hasLeadingSlash('/api/v1/users')).toBe(true);
  });

  it('returns false for strings not starting with forward slash', () => {
    expect(hasLeadingSlash('path')).toBe(false);
    expect(hasLeadingSlash('path/to/resource')).toBe(false);
    expect(hasLeadingSlash('api/v1/users')).toBe(false);
    expect(hasLeadingSlash('\\path')).toBe(false); // backslash
  });

  it('returns false for empty string', () => {
    expect(hasLeadingSlash('')).toBe(false);
  });

  it('returns false for non-string values', () => {
    expect(hasLeadingSlash(null)).toBe(false);
    expect(hasLeadingSlash(undefined)).toBe(false);
    expect(hasLeadingSlash(42)).toBe(false);
    expect(hasLeadingSlash(true)).toBe(false);
    expect(hasLeadingSlash({})).toBe(false);
    expect(hasLeadingSlash([])).toBe(false);
  });

  it('handles strings with only forward slash', () => {
    expect(hasLeadingSlash('/')).toBe(true);
  });

  it('handles strings with multiple leading slashes', () => {
    expect(hasLeadingSlash('//')).toBe(true);
    expect(hasLeadingSlash('//path')).toBe(true);
  });

  it('returns false for strings with whitespace before slash', () => {
    expect(hasLeadingSlash(' /')).toBe(false);
    expect(hasLeadingSlash('\t/')).toBe(false);
    expect(hasLeadingSlash('\n/')).toBe(false);
  });
});