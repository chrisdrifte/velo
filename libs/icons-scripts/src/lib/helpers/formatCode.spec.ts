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

  it('formats code using prettier with default typescript parser', async () => {
    const inputCode = 'const x=1;const y=2;';
    const formattedCode = "const x = 1;\nconst y = 2;\n";
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode);

    expect(format).toHaveBeenCalledWith(inputCode, {
      parser: 'typescript',
      singleQuote: true,
      trailingComma: 'es5',
      tabWidth: 2,
      semi: true,
    });
    expect(result).toBe(formattedCode);
  });

  it('formats code with babel-ts parser when specified', async () => {
    const inputCode = 'const x=1;';
    const formattedCode = 'const x = 1;\n';
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode, 'babel-ts');

    expect(format).toHaveBeenCalledWith(inputCode, {
      parser: 'babel-ts',
      singleQuote: true,
      trailingComma: 'es5',
      tabWidth: 2,
      semi: true,
    });
    expect(result).toBe(formattedCode);
  });

  it('handles TypeScript code', async () => {
    const inputCode = 'interface User{name:string;age:number;}';
    const formattedCode = 'interface User {\n  name: string;\n  age: number;\n}\n';
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode);

    expect(result).toBe(formattedCode);
  });

  it('handles React/JSX code', async () => {
    const inputCode = 'const App=()=><div>Hello</div>;';
    const formattedCode = "const App = () => <div>Hello</div>;\n";
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode);

    expect(result).toBe(formattedCode);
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

  it('handles malformed code gracefully', async () => {
    const malformedCode = 'const x = {{{;';
    const formatError = new Error('Parsing error');
    (format as any).mockRejectedValue(formatError);

    const result = await formatCode(malformedCode);

    expect(result).toBe(malformedCode);
    expect(console.warn).toHaveBeenCalled();
  });

  it('uses correct prettier configuration', async () => {
    const inputCode = 'const x = 1';
    (format as any).mockResolvedValue('const x = 1;\n');

    await formatCode(inputCode);

    expect(format).toHaveBeenCalledWith(inputCode, {
      parser: 'typescript',
      singleQuote: true,
      trailingComma: 'es5',
      tabWidth: 2,
      semi: true,
    });
  });

  it('handles complex nested code structures', async () => {
    const inputCode = 'const obj={a:{b:{c:1}}};const arr=[1,2,3,];';
    const formattedCode = 'const obj = { a: { b: { c: 1 } } };\nconst arr = [1, 2, 3];\n';
    (format as any).mockResolvedValue(formattedCode);

    const result = await formatCode(inputCode);

    expect(result).toBe(formattedCode);
  });

  it('preserves prettier error details in warning', async () => {
    const inputCode = 'const x = 1;';
    const specificError = new Error('Unexpected token at line 1');
    (format as any).mockRejectedValue(specificError);

    await formatCode(inputCode);

    expect(console.warn).toHaveBeenCalledWith('Failed to format code with Prettier:', specificError);
  });
});