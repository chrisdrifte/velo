import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Find all files with a specific extension in a directory recursively.
 * This is a generalized version of findSvgFiles that can work with any extension.
 */
export async function findFilesWithExtension(
  directory: string,
  extension: string
): Promise<string[]> {
  const files: string[] = [];
  
  // Ensure extension starts with a dot
  const normalizedExtension = extension.startsWith('.') ? extension : `.${extension}`;
  
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      
      if (entry.isDirectory()) {
        // Recursively search subdirectories
        const subdirFiles = await findFilesWithExtension(fullPath, normalizedExtension);
        files.push(...subdirFiles);
      } else if (entry.isFile() && entry.name.endsWith(normalizedExtension)) {
        files.push(fullPath);
      }
    }
  } catch {
    // Directory doesn't exist or can't be read
    return [];
  }
  
  return files.sort();
}

/**
 * Find all SVG files in a directory recursively.
 * This is a convenience function that uses findFilesWithExtension.
 */
export async function findSvgFiles(directory: string): Promise<string[]> {
  return findFilesWithExtension(directory, '.svg');
}