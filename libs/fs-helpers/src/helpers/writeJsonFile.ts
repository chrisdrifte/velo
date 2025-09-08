import { writeFile } from './writeFile.js';

/**
 * Writes an object as formatted JSON to a file.
 * The JSON is formatted with 2-space indentation.
 */
export async function writeJsonFile(
  filePath: string,
  data: unknown,
  options?: { indent?: number }
): Promise<void> {
  const indent = options?.indent ?? 2;
  const content = JSON.stringify(data, null, indent);
  await writeFile(filePath, content, { encoding: 'utf8' });
}