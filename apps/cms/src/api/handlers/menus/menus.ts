import { get } from '../../client/get';
import { menuSummaryArraySchema } from './menuSchemas';

export const menus = () =>
  get('/menus').then((result) => menuSummaryArraySchema.parse(result));