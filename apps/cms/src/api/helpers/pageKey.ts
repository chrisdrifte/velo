export const pageKey = (params: { pageId?: string } = {}) =>
  params ? (['cms-api', 'pages', params] as const) : (['pages'] as const);
