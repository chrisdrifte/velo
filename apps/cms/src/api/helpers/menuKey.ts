export const menuKey = (menuId?: string) =>
  menuId ? (['menu', menuId] as const) : (['menu'] as const);