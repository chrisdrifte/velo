import type { MenuItem } from '../../schemas/menus/MenuItemSchema';

export type CreateMenuData = {
  name: string;
  slug: string;
  language: string;
  data: MenuItem[];
};