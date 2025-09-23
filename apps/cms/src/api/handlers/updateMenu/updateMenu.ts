import { mutate } from '../../client/mutate';
import { UpdateMenuData } from './UpdateMenuData';
import { createMenuResponseSchema } from '../createMenu/createMenuResponseSchema';

export const updateMenu = (menuId: string, data: UpdateMenuData) =>
  mutate('/menus/:menuId', { menuId }, data).then((result) => 
    createMenuResponseSchema.parse(result)
  );