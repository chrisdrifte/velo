import { remove } from '../../client/remove';

export const deleteMenu = (id: string) =>
  remove('/menus/:id', { id });