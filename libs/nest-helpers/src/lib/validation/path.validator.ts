export const hasLeadingSlash = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.startsWith('/');
