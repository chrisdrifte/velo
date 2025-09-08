import { describe, it, expect } from 'vitest';
import { isI18nFile } from './isI18nFile.js';

describe('isI18nFile', () => {
  it('identifies valid i18n JSON files', () => {
    expect(isI18nFile('messages.en.json')).toBe(true);
    expect(isI18nFile('common.fr.json')).toBe(true);
    expect(isI18nFile('validation.de.json')).toBe(true);
    expect(isI18nFile('errors.es.json')).toBe(true);
    expect(isI18nFile('nav.ja.json')).toBe(true);
  });

  it('identifies valid i18n files with full paths', () => {
    expect(isI18nFile('/path/to/messages.en.json')).toBe(true);
    expect(isI18nFile('./locales/common.fr.json')).toBe(true);
    expect(isI18nFile('../i18n/validation.de.json')).toBe(true);
    expect(isI18nFile('/deep/nested/path/errors.es.json')).toBe(true);
  });

  it('rejects non-JSON files', () => {
    expect(isI18nFile('messages.en.txt')).toBe(false);
    expect(isI18nFile('common.fr.js')).toBe(false);
    expect(isI18nFile('validation.de.ts')).toBe(false);
    expect(isI18nFile('errors.es.xml')).toBe(false);
  });

  it('rejects JSON files without language code', () => {
    expect(isI18nFile('messages.json')).toBe(false);
    expect(isI18nFile('config.json')).toBe(false);
    expect(isI18nFile('package.json')).toBe(false);
    expect(isI18nFile('data.json')).toBe(false);
  });

  it('rejects files with invalid language codes', () => {
    expect(isI18nFile('messages.eng.json')).toBe(false); // too long
    expect(isI18nFile('messages.e.json')).toBe(false); // too short
    expect(isI18nFile('messages.EN.json')).toBe(false); // uppercase
    expect(isI18nFile('messages.1n.json')).toBe(false); // contains number
    expect(isI18nFile('messages.a1.json')).toBe(false); // contains number
  });

  it('handles edge cases', () => {
    expect(isI18nFile('.en.json')).toBe(true); // starts with dot
    expect(isI18nFile('a.fr.json')).toBe(true); // single character name
    expect(isI18nFile('very-long-filename.de.json')).toBe(true); // long name
  });

  it('rejects files with language-like patterns in wrong positions', () => {
    expect(isI18nFile('en.messages.json')).toBe(false); // language at start
    expect(isI18nFile('messages.en.fr.json')).toBe(false); // multiple language-like patterns
    expect(isI18nFile('en.json.backup')).toBe(false); // doesn't end with .json
  });

  it('handles complex filenames correctly', () => {
    expect(isI18nFile('component-messages.en.json')).toBe(true);
    expect(isI18nFile('error_messages.fr.json')).toBe(true);
    expect(isI18nFile('user.profile.settings.de.json')).toBe(true);
  });

  it('handles empty and invalid inputs', () => {
    expect(isI18nFile('')).toBe(false);
    expect(isI18nFile('.json')).toBe(false);
    expect(isI18nFile('json')).toBe(false);
    expect(isI18nFile('.en')).toBe(false);
  });
});