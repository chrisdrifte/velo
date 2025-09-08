import { describe, it, expect, vi, beforeEach } from 'vitest';
import { formatCode } from './formatCode.js';
import { format } from 'prettier';

// Mock prettier
vi.mock('prettier', () => ({
  format: vi.fn()
}));

describe('formatCode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock console.warn to avoid noise in tests
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns formatted code when prettier succeeds', async () => {
    const inputCode = 'const x=1;const y=2;';
    const formattedCode = "const x = 1;\nconst y = 2;\n";
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode);

    expect(result).toBe(formattedCode);
  });

  it('uses specified parser when provided', async () => {
    const inputCode = 'const x=1;';
    const formattedCode = 'const x = 1;\n';
    (format as any).mockResolvedValue(formattedCode);

    await formatCode(inputCode, 'babel-ts');

    expect(format).toHaveBeenCalledWith(inputCode, {
      parser: 'babel-ts',
      singleQuote: true,
      trailingComma: 'es5',
      tabWidth: 2,
      semi: true,
    });
  });

  it('returns original code when prettier fails', async () => {
    const inputCode = 'const x = 1;';
    const prettierError = new Error('Syntax error');
    (format as any).mockRejectedValue(prettierError);

    const result = await formatCode(inputCode);

    expect(result).toBe(inputCode);
    expect(console.warn).toHaveBeenCalledWith('Failed to format code with Prettier:', prettierError);
  });

  it('handles empty code', async () => {
    const inputCode = '';
    const formattedCode = '';
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode);

    expect(result).toBe(formattedCode);
  });

  it('gracefully handles malformed code by returning original', async () => {
    const malformedCode = 'const x = {{{;';
    const formatError = new Error('Parsing error');
    (format as any).mockRejectedValue(formatError);

    const result = await formatCode(malformedCode);

    expect(result).toBe(malformedCode);
    expect(console.warn).toHaveBeenCalled();
  });
});