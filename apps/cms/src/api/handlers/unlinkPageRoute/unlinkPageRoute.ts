import { UnlinkPageRouteData } from './UnlinkPageRouteData';
import { remove } from '../../client/remove';
import { unlinkPageRouteResponseSchema } from './unlinkPageRouteResponseSchema';

export const unlinkPageRoute = ({ id, url: url }: UnlinkPageRouteData) =>
  remove('/page-routes/:id?url=:url', { id, url }).then((result) =>
    unlinkPageRouteResponseSchema.parse(result),
  );
