import { get } from '../../client/get';
import { menuSummaryArraySchema } from './schemas';

export const menus = () =>
  get('/menus').then((result) => menuSummaryArraySchema.parse(result));