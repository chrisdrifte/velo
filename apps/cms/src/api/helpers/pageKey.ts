export const pageKey = (params: { pageId?: string } = {}) =>
  Object.keys(params).length
    ? (['pages', params] as const)
    : (['pages'] as const);
