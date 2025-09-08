/** Type guard that checks if a value is a non-empty string starting with a forward slash */
export const hasLeadingSlash = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.startsWith('/');
