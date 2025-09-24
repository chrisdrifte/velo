import { create } from '../../client/create';

export const publishMenu = (id: string) =>
  create('/menus/:id/publish', { id }, {});