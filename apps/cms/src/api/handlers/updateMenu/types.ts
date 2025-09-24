import type { MenuItem } from '../../schemas/menuItem';

export type UpdateMenuData = {
  name?: string;
  language?: string;
  data?: MenuItem[];
};