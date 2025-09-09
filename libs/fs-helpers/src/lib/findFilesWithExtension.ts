import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Find all files with a specific extension in a directory recursively
 * Generalized version of findSvgFiles for better reusability
 */
export async function findFilesWithExtension(directory: string, extension: string): Promise<string[]> {
  const matchingFiles: string[] = [];
  
  // Ensure extension starts with a dot
  const ext = extension.startsWith('.') ? extension : `.${extension}`;
  
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      
      if (entry.isDirectory()) {
        // Recursively search subdirectories
        const subdirFiles = await findFilesWithExtension(fullPath, ext);
        matchingFiles.push(...subdirFiles);
      } else if (entry.isFile() && entry.name.endsWith(ext)) {
        matchingFiles.push(fullPath);
      }
    }
  } catch {
    // Directory doesn't exist or can't be read
    return [];
  }
  
  return matchingFiles.sort();
}