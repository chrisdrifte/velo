export const assetsKey = (params: { 
  groupId?: string;
  language?: string;
  q?: string;
  page?: number;
  limit?: number;
} = {}) =>
  Object.keys(params).length
    ? (['assets', params] as const)
    : (['assets'] as const);