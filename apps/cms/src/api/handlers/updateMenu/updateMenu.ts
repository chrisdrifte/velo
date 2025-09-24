import { UpdateMenuData } from './UpdateMenuData';
import { mutate } from '../../client/mutate';
import { updateMenuResponseSchema } from './updateMenuResponseSchema';

export const updateMenu = (id: string, data: UpdateMenuData) =>
  mutate('/menus/:id', { id }, data).then((result) =>
    updateMenuResponseSchema.parse(result)
  );