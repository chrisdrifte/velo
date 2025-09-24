import { get } from '../../client/get';

export async function listMenus() {
  return get('/menus');
}