import { describe, expect, it } from 'vitest';

import { getProductDescription } from './getProductDescription.js';

describe('getProductDescription', () => {
  it('concatenates heading and subheading with a space', () => {
    expect(getProductDescription({ heading: 'Coffee', subheading: 'Premium' })).toBe('Coffee Premium');
  });

  it('returns only subheading when heading is empty', () => {
    expect(getProductDescription({ heading: '', subheading: 'Premium' })).toBe('Premium');
  });

  it('returns only heading when subheading is empty', () => {
    expect(getProductDescription({ heading: 'Coffee', subheading: '' })).toBe('Coffee');
  });

  it('returns empty string when both are empty', () => {
    expect(getProductDescription({ heading: '', subheading: '' })).toBe('');
  });

  it('trims whitespace and concatenates properly', () => {
    expect(getProductDescription({ heading: '  Coffee  ', subheading: '  Premium  ' })).toBe('Coffee Premium');
  });

  it('handles whitespace-only strings as empty', () => {
    expect(getProductDescription({ heading: '   ', subheading: 'Premium' })).toBe('Premium');
    expect(getProductDescription({ heading: 'Coffee', subheading: '   ' })).toBe('Coffee');
    expect(getProductDescription({ heading: '   ', subheading: '   ' })).toBe('');
  });

  it('handles undefined values gracefully', () => {
    expect(getProductDescription({ heading: undefined as any, subheading: 'Premium' })).toBe('Premium');
    expect(getProductDescription({ heading: 'Coffee', subheading: undefined as any })).toBe('Coffee');
    expect(getProductDescription({ heading: undefined as any, subheading: undefined as any })).toBe('');
  });
});