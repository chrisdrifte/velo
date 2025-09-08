import fs from 'node:fs/promises';

/**
 * Reads a file and returns its contents as a string.
 * Uses UTF-8 encoding by default.
 */
export async function readFile(
  filePath: string,
  options?: { encoding?: BufferEncoding }
): Promise<string> {
  const encoding = options?.encoding ?? 'utf8';
  return fs.readFile(filePath, encoding);
}