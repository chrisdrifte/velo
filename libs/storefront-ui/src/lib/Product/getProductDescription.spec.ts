import { describe, expect, it } from 'vitest';

import { getProductDescription } from './getProductDescription.js';

describe('getProductDescription', () => {
  it('concatenates heading and subheading with a space', () => {
    expect(getProductDescription({ heading: 'Coffee', subheading: 'Premium' })).toBe('Coffee Premium');
  });

  it('handles empty heading', () => {
    expect(getProductDescription({ heading: '', subheading: 'Premium' })).toBe(' Premium');
  });

  it('handles empty subheading', () => {
    expect(getProductDescription({ heading: 'Coffee', subheading: '' })).toBe('Coffee ');
  });

  it('handles both empty strings', () => {
    expect(getProductDescription({ heading: '', subheading: '' })).toBe(' ');
  });

  it('handles strings with whitespace', () => {
    expect(getProductDescription({ heading: '  Coffee  ', subheading: '  Premium  ' })).toBe('  Coffee     Premium  ');
  });
});