import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Find all SVG files in a directory recursively
 */
export async function findSvgFiles(directory: string): Promise<string[]> {
  const svgFiles: string[] = [];
  
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      
      if (entry.isDirectory()) {
        // Recursively search subdirectories
        const subdirFiles = await findSvgFiles(fullPath);
        svgFiles.push(...subdirFiles);
      } else if (entry.isFile() && entry.name.endsWith('.svg')) {
        svgFiles.push(fullPath);
      }
    }
  } catch (error) {
    // Directory doesn't exist or can't be read
    return [];
  }
  
  return svgFiles.sort();
}