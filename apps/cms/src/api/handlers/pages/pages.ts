import { get } from '../../client/get';
import { pageSummaryArraySchema } from './pageSummaryArraySchema';

export const pages = () =>
  get('/pages').then((result) => pageSummaryArraySchema.parse(result));
