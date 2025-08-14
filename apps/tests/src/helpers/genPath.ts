export const genPath = (prefix: string) =>
  `/${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
