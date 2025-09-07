export const redirectKey = (params: { redirectId?: string } = {}) =>
  Object.keys(params).length
    ? (['redirects', params] as const)
    : (['redirects'] as const);
