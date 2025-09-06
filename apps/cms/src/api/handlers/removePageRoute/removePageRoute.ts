import { RemovePageRouteData } from './RemovePageRouteData';
import { remove } from '../../client/remove';
import { removePageRouteResponseSchema } from './removePageRouteResponseSchema';

export const removePageRoute = ({ id, url: url }: RemovePageRouteData) =>
  remove('/page-routes/:id?url=:url', { id, url }).then((result) =>
    removePageRouteResponseSchema.parse(result),
  );
