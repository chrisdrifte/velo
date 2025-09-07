import { EditPageRouteData } from './EditPageRouteData';
import { editPageRouteResponseSchema } from './editPageRouteResponseSchema';
import { mutate } from '../../client/mutate';

export const editPageRoute = ({ id, pageId }: EditPageRouteData) =>
  mutate('/page-routes/:id', { id }, { pageId }).then((result) =>
    editPageRouteResponseSchema.parse(result),
  );
