export const assetsKey = (params: { 
  groupId?: string;
  language?: string;
} = {}) =>
  Object.keys(params).length
    ? (['assets', params] as const)
    : (['assets'] as const);