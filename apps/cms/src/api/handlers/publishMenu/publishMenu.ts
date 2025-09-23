import { create } from '../../client/create';
import { publishMenuResponseSchema } from './publishMenuResponseSchema';

export const publishMenu = ({ menuId }: { menuId: string }) =>
  create('/menus/:menuId/publish', { menuId }, {}).then((result) =>
    publishMenuResponseSchema.parse(result),
  );