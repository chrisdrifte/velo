import { writeFile } from './writeFile.js';

/**
 * Writes data as formatted JSON to a file
 */
export async function writeJsonFile(filePath: string, data: unknown): Promise<void> {
  const text = JSON.stringify(data, null, 2);
  await writeFile(filePath, text, { encoding: 'utf8' });
}