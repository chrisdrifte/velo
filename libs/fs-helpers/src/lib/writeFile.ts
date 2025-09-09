import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Ensures the parent directory exists and writes the file.
 * Combines the best features from all existing writeFile implementations.
 */
export async function writeFile(
  filePath: string,
  data: string | Buffer,
  options?: { mode?: number; encoding?: BufferEncoding }
): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const writeOptions = {
    encoding: options?.encoding ?? 'utf8',
    mode: options?.mode,
  };
  await fs.writeFile(filePath, data, writeOptions);
}