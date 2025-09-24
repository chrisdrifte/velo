import { create } from '../../client/create';
import { viewMenuSchema } from './schemas';
import { CreateMenuData } from './types';

export const createMenu = (data: CreateMenuData) =>
  create('/menus', {}, data).then((result) => viewMenuSchema.parse(result));