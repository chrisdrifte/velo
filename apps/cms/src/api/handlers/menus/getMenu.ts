import { get } from '../../client/get';
import { viewMenuSchema } from './schemas';

export const getMenu = (id: string) =>
  get('/menus/:id', { id }).then((result) => viewMenuSchema.parse(result));