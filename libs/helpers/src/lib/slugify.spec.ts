import { describe, expect, it } from 'vitest';
import { slugify } from './slugify.js';

describe('slugify', () => {
  it('converts basic strings to lowercase slug format', () => {
    expect(slugify('Hello World')).toBe('hello-world');
    expect(slugify('Main Navigation')).toBe('main-navigation');
  });

  it('removes special characters', () => {
    expect(slugify('Hello @#$% World!')).toBe('hello-world');
    expect(slugify('Test & Demo')).toBe('test-demo');
    expect(slugify('Price: $19.99')).toBe('price-1999');
  });

  it('handles multiple spaces and hyphens', () => {
    expect(slugify('  Hello   World  ')).toBe('hello-world');
    expect(slugify('Hello--World---Test')).toBe('hello-world-test');
    expect(slugify('   Multiple   Spaces   ')).toBe('multiple-spaces');
  });

  it('handles edge cases', () => {
    expect(slugify('')).toBe('');
    expect(slugify('   ')).toBe('');
    expect(slugify('---')).toBe('');
    expect(slugify('123')).toBe('123');
    expect(slugify('a')).toBe('a');
  });

  it('preserves existing hyphens appropriately', () => {
    expect(slugify('pre-existing-hyphens')).toBe('pre-existing-hyphens');
    expect(slugify('Mixed-Case-With-Hyphens')).toBe('mixed-case-with-hyphens');
  });

  it('handles unicode and accented characters', () => {
    expect(slugify('Café Menu')).toBe('caf-menu');
    expect(slugify('Naïve Approach')).toBe('nave-approach');
  });

  it('removes leading and trailing hyphens', () => {
    expect(slugify('-leading-hyphen')).toBe('leading-hyphen');
    expect(slugify('trailing-hyphen-')).toBe('trailing-hyphen');
    expect(slugify('-both-sides-')).toBe('both-sides');
  });
});