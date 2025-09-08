import { describe, it, expect } from 'vitest';
import { isHidden } from './isHidden.js';

describe('isHidden', () => {
  it('identifies hidden files starting with dot', () => {
    expect(isHidden('/path/to/.hidden')).toBe(true);
    expect(isHidden('/path/to/.gitignore')).toBe(true);
    expect(isHidden('/path/to/.env')).toBe(true);
    expect(isHidden('.vscode')).toBe(true);
  });

  it('identifies hidden files with longer names', () => {
    expect(isHidden('/path/to/.hidden-file.txt')).toBe(true);
    expect(isHidden('/path/to/.very-long-hidden-filename')).toBe(true);
    expect(isHidden('.cache')).toBe(true);
  });

  it('does not identify regular files as hidden', () => {
    expect(isHidden('/path/to/file.txt')).toBe(false);
    expect(isHidden('/path/to/document.pdf')).toBe(false);
    expect(isHidden('readme.md')).toBe(false);
    expect(isHidden('package.json')).toBe(false);
  });

  it('handles files with dots in the middle correctly', () => {
    expect(isHidden('/path/to/file.config.js')).toBe(false);
    expect(isHidden('/path/to/test.spec.ts')).toBe(false);
    expect(isHidden('vite.config.ts')).toBe(false);
  });

  it('works with absolute paths', () => {
    expect(isHidden('/home/user/.bashrc')).toBe(true);
    expect(isHidden('/home/user/Documents/file.txt')).toBe(false);
    expect(isHidden('/var/log/.hidden-log')).toBe(true);
  });

  it('works with relative paths', () => {
    expect(isHidden('../.hidden')).toBe(true);
    expect(isHidden('./file.txt')).toBe(false);
    expect(isHidden('folder/.hidden')).toBe(true);
    expect(isHidden('folder/file.txt')).toBe(false);
  });

  it('handles edge cases', () => {
    expect(isHidden('.')).toBe(true);
    expect(isHidden('..')).toBe(true);
    expect(isHidden('/')).toBe(false);
    expect(isHidden('')).toBe(false);
  });

  it('handles paths with multiple directories', () => {
    expect(isHidden('/deep/nested/path/.hidden')).toBe(true);
    expect(isHidden('/deep/nested/path/visible')).toBe(false);
    expect(isHidden('/normal/path/to/.config/file')).toBe(false); // file is "file", directory is ".config"
  });
});