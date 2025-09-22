import { get } from '../../client/get';
import { menuSchema } from './menuSchemas';

export const menu = (menuId: string) =>
  get(`/menus/${menuId}`).then((result) => menuSchema.parse(result));