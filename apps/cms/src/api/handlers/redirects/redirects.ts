import { get } from '../../client/get';
import { redirectSummaryArraySchema } from './redirectSummaryArraySchema';

export const redirects = () =>
  get('/redirects').then((result) => redirectSummaryArraySchema.parse(result));
