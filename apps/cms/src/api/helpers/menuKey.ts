export const menuKey = (params?: { menuId?: string }) => {
  const base = ['menu'];
  
  if (params?.menuId) {
    return [...base, params.menuId];
  }
  
  return base;
};