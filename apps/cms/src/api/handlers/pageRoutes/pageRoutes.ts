import { get } from '../../client/get';
import { pageRouteSummaryArraySchema } from './pageRouteSummaryArraySchema';

export const pageRoutes = () =>
  get('/page-routes').then((result) =>
    pageRouteSummaryArraySchema.parse(result),
  );
