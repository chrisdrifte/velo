import { readFile } from './readFile.js';

/**
 * Reads and parses a JSON file, returning the parsed object.
 * Returns an empty object {} if the file cannot be read or parsed.
 */
export async function readJsonFile<T = Record<string, unknown>>(
  filePath: string
): Promise<T> {
  try {
    const content = await readFile(filePath);
    return JSON.parse(content) as T;
  } catch {
    return {} as T;
  }
}