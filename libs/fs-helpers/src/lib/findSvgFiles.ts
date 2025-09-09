import { findFilesWithExtension } from './findFilesWithExtension.js';

/**
 * Find all SVG files in a directory recursively
 * Convenience wrapper around findFilesWithExtension for backward compatibility
 */
export async function findSvgFiles(directory: string): Promise<string[]> {
  return findFilesWithExtension(directory, '.svg');
}