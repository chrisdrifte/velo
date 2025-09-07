/**
 * Sanitizes a file name to create a valid React component name
 */
export function sanitizeComponentName(fileName: string): string {
  // Remove file extension and special suffixes
  let name = fileName
    .replace(/\.svg$/, '')
    .replace(/\.keepcolor$/, '')
    .replace(/\.raw$/, '');

  // Handle leading digits first
  if (/^\d/.test(name)) {
    name = `Icon${name}`;
  }

  // If the name is already PascalCase (like CircleFill), keep it
  if (/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
    // It's already a valid component name
  } else {
    // Convert to PascalCase while preserving existing camelCase
    // Split on hyphens, underscores, spaces, and dots
    const parts = name.split(/[-_\s.]+/);
    name = parts
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join('');
  }

  // Handle reserved words and keywords
  const reservedWords = [
    'abstract', 'arguments', 'await', 'boolean', 'break', 'byte', 'case', 'catch',
    'char', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do',
    'double', 'else', 'enum', 'eval', 'export', 'extends', 'false', 'final',
    'finally', 'float', 'for', 'function', 'goto', 'if', 'implements', 'import',
    'in', 'instanceof', 'int', 'interface', 'let', 'long', 'native', 'new',
    'null', 'package', 'private', 'protected', 'public', 'return', 'short',
    'static', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
    'transient', 'true', 'try', 'typeof', 'var', 'void', 'volatile', 'while',
    'with', 'yield'
  ];

  if (reservedWords.includes(name.toLowerCase())) {
    name = `${name}Icon`;
  }

  // Ensure the name is valid (starts with letter or underscore, contains only alphanumeric and underscore)
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Cannot create valid component name from '${fileName}'. Please rename the file.`);
  }

  return name;
}