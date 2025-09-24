import { mutate } from '../../client/mutate';
import { viewMenuSchema } from './schemas';
import { UpdateMenuData } from './types';

export const updateMenu = ({ id, ...data }: UpdateMenuData & { id: string }) =>
  mutate('/menus/:id', { id }, data).then((result) => viewMenuSchema.parse(result));