import { MenuItem } from '../../schemas/menuItemSchema';

export type UpdateMenuData = {
  name?: string;
  language?: string;
  data?: MenuItem[];
};