import fs from 'node:fs/promises';
import path from 'node:path';

/** Ensures parent directory exists and writes a file with UTF-8 encoding */
export async function writeFile(filePath: string, content: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content, 'utf-8');
}