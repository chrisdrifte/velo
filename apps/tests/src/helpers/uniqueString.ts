/** Generates a unique string using timestamp and random characters for testing purposes */
export const uniqueString = (prefix = 'e2e') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
