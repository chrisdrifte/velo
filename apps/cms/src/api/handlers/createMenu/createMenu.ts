import { CreateMenuData } from './CreateMenuData';
import { create } from '../../client/create';
import { createMenuResponseSchema } from './createMenuResponseSchema';

export const createMenu = (body: CreateMenuData) =>
  create(
    '/menus',
    {},
    { name: body.name, language: body.language },
  ).then((result) => createMenuResponseSchema.parse(result));