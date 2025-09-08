import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Ensures the parent directory exists and writes the file.
 * Supports both string and Buffer data with configurable encoding and mode.
 */
export async function writeFile(
  filePath: string,
  data: string | Buffer,
  options?: { 
    encoding?: BufferEncoding; 
    mode?: number; 
    flag?: string; 
  }
): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  
  const writeOptions = {
    encoding: options?.encoding ?? 'utf8',
    mode: options?.mode,
    flag: options?.flag ?? 'w',
  };
  
  await fs.writeFile(filePath, data, writeOptions);
}