import { format } from 'prettier';

/**
 * Format code using Prettier
 */
export async function formatCode(code: string, parser: 'typescript' | 'babel-ts' = 'typescript'): Promise<string> {
  try {
    return await format(code, {
      parser,
      singleQuote: true,
      trailingComma: 'es5',
      tabWidth: 2,
      semi: true,
    });
  } catch (error) {
    console.warn('Failed to format code with Prettier:', error);
    return code;
  }
}