import { describe, it, expect } from 'vitest';
import { isLanguageTag } from './language.validator.js';

describe('isLanguageTag', () => {
  it('accepts universal wildcard tag', () => {
    expect(isLanguageTag('**')).toBe(true);
  });

  it('accepts valid two-letter language codes', () => {
    expect(isLanguageTag('en')).toBe(true);
    expect(isLanguageTag('fr')).toBe(true);
    expect(isLanguageTag('de')).toBe(true);
    expect(isLanguageTag('ja')).toBe(true);
  });

  it('accepts valid language-country codes', () => {
    expect(isLanguageTag('en-US')).toBe(true);
    expect(isLanguageTag('en-GB')).toBe(true);
    expect(isLanguageTag('fr-FR')).toBe(true);
    expect(isLanguageTag('de-DE')).toBe(true);
    expect(isLanguageTag('ja-JP')).toBe(true);
  });

  it('rejects invalid language codes', () => {
    expect(isLanguageTag('a')).toBe(false);
    expect(isLanguageTag('abc')).toBe(false);
    expect(isLanguageTag('EN')).toBe(false); // uppercase not allowed for language
    expect(isLanguageTag('1a')).toBe(false);
    expect(isLanguageTag('a1')).toBe(false);
  });

  it('rejects invalid country codes', () => {
    expect(isLanguageTag('en-us')).toBe(false); // lowercase not allowed for country
    expect(isLanguageTag('en-USA')).toBe(false); // too long
    expect(isLanguageTag('en-U')).toBe(false); // too short
    expect(isLanguageTag('en-1A')).toBe(false); // numbers not allowed
  });

  it('rejects invalid formats', () => {
    expect(isLanguageTag('en-US-CA')).toBe(false); // too many parts
    expect(isLanguageTag('en_US')).toBe(false); // wrong separator
    expect(isLanguageTag('en-')).toBe(false); // incomplete
    expect(isLanguageTag('-US')).toBe(false); // incomplete
    expect(isLanguageTag('en--US')).toBe(false); // double separator
  });

  it('rejects non-string values', () => {
    expect(isLanguageTag(null)).toBe(false);
    expect(isLanguageTag(undefined)).toBe(false);
    expect(isLanguageTag(42)).toBe(false);
    expect(isLanguageTag(true)).toBe(false);
    expect(isLanguageTag({})).toBe(false);
    expect(isLanguageTag([])).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isLanguageTag('')).toBe(false);
  });

  it('rejects strings with whitespace', () => {
    expect(isLanguageTag(' en')).toBe(false);
    expect(isLanguageTag('en ')).toBe(false);
    expect(isLanguageTag('en US')).toBe(false);
  });
});