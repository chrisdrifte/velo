import { CreateMenuData } from './CreateMenuData';
import { create } from '../../client/create';
import { createMenuResponseSchema } from './createMenuResponseSchema';

export const createMenu = (body: CreateMenuData) =>
  create('/menus', {}, body).then((result) =>
    createMenuResponseSchema.parse(result)
  );