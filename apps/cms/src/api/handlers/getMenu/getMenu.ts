import { get } from '../../client/get';

export async function getMenu(menuId: string) {
  return get('/menus/{menuId}', { menuId });
}