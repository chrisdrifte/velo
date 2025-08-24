import { PageSummaryArraySchema } from './PageSummaryArraySchema';
import { get } from '../../client/get';

export const pages = () =>
  get('/pages').then((result) => PageSummaryArraySchema.parse(result));
