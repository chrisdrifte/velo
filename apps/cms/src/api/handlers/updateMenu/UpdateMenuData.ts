import type { MenuItem } from '../../schemas/menus/MenuItemSchema';

export type UpdateMenuData = {
  name?: string;
  language?: string;   // allowed; enforce uniqueness
  data?: MenuItem[];
};