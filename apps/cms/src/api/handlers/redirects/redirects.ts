import { RedirectSummaryArraySchema } from './RedirectSummaryArraySchema';
import { get } from '../../client/get';

export const redirects = () =>
  get('/redirects').then((result) => RedirectSummaryArraySchema.parse(result));
