export const isIsoNum = (n: unknown) =>
  typeof n === 'number' && Number.isFinite(n);
