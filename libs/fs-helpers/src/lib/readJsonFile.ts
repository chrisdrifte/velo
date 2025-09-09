import fs from 'node:fs/promises';

/**
 * Reads and parses a JSON file, returning empty object {} if file cannot be read
 */
export async function readJsonFile<T = unknown>(filePath: string): Promise<T> {
  try {
    const text = await fs.readFile(filePath, 'utf8');
    return JSON.parse(text);
  } catch {
    return {} as T;
  }
}