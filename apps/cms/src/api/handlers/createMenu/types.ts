import type { MenuItem } from '../../schemas/menuItem';

export type CreateMenuData = {
  name: string;
  slug?: string;
  language: string;
  data: MenuItem[];
};