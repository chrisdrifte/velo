import { PageRouteSummaryArraySchema } from './PageRouteSummaryArraySchema';
import { get } from '../../client/get';

export const pageRoutes = () =>
  get('/page-routes').then((result) =>
    PageRouteSummaryArraySchema.parse(result),
  );
