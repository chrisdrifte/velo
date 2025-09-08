import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fileExists } from './fileExists.js';
import fs from 'node:fs';

// Mock the fs module
vi.mock('node:fs', () => ({
  default: {
    existsSync: vi.fn()
  }
}));

describe('fileExists', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns true when file exists', () => {
    (fs.existsSync as any).mockReturnValue(true);
    
    const result = fileExists('/path/to/existing/file.txt');
    
    expect(fs.existsSync).toHaveBeenCalledWith('/path/to/existing/file.txt');
    expect(result).toBe(true);
  });

  it('returns false when file does not exist', () => {
    (fs.existsSync as any).mockReturnValue(false);
    
    const result = fileExists('/path/to/nonexistent/file.txt');
    
    expect(fs.existsSync).toHaveBeenCalledWith('/path/to/nonexistent/file.txt');
    expect(result).toBe(false);
  });

  it('handles absolute paths', () => {
    (fs.existsSync as any).mockReturnValue(true);
    
    const result = fileExists('/home/user/documents/file.pdf');
    
    expect(fs.existsSync).toHaveBeenCalledWith('/home/user/documents/file.pdf');
    expect(result).toBe(true);
  });

  it('handles relative paths', () => {
    (fs.existsSync as any).mockReturnValue(false);
    
    const result = fileExists('./relative/path/file.js');
    
    expect(fs.existsSync).toHaveBeenCalledWith('./relative/path/file.js');
    expect(result).toBe(false);
  });

  it('handles file paths with special characters', () => {
    (fs.existsSync as any).mockReturnValue(true);
    
    const result = fileExists('/path/to/file-with-dashes_and_underscores.json');
    
    expect(fs.existsSync).toHaveBeenCalledWith('/path/to/file-with-dashes_and_underscores.json');
    expect(result).toBe(true);
  });

  it('works with different file extensions', () => {
    (fs.existsSync as any).mockReturnValue(true);
    
    expect(fileExists('test.ts')).toBe(true);
    expect(fileExists('config.json')).toBe(true);
    expect(fileExists('readme.md')).toBe(true);
    expect(fileExists('script.sh')).toBe(true);
    
    expect(fs.existsSync).toHaveBeenCalledTimes(4);
  });

  it('handles empty string gracefully', () => {
    (fs.existsSync as any).mockReturnValue(false);
    
    const result = fileExists('');
    
    expect(fs.existsSync).toHaveBeenCalledWith('');
    expect(result).toBe(false);
  });
});