import { remove } from '../../client/remove';

export async function deleteMenu(menuId: string) {
  return remove('/menus/{menuId}', { menuId });
}