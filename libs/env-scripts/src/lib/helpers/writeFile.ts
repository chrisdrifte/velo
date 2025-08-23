import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Ensures the parent directory exists and writes the file (utf-8 by default).
 */
export async function writeFile(
  filePath: string,
  data: string | Buffer,
  options?: { mode?: number }
) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, data, options);
}
