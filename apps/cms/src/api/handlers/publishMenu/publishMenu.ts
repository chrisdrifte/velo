import { create } from '../../client/create';

export async function publishMenu(menuId: string) {
  return create('/menus/{menuId}/publish', { menuId }, {});
}