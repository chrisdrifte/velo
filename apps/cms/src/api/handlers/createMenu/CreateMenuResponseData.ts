import type { MenuItem } from '../../schemas/menus/MenuItemSchema';

export type CreateMenuResponseData = {
  id: string;
  name: string;
  slug: string;
  language: string;
  data: MenuItem[];
  updatedAt: string;
};