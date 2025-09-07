export const pageRouteKey = (params: { pageRouteId?: string } = {}) =>
  Object.keys(params).length
    ? (['page-routes', params] as const)
    : (['page-routes'] as const);
