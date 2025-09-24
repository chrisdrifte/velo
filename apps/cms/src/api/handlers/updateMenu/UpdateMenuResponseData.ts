import type { MenuItem } from '../../schemas/menus/MenuItemSchema';

export type UpdateMenuResponseData = {
  id: string;
  name: string;
  slug: string;
  language: string;
  data: MenuItem[];
  updatedAt: string;
};