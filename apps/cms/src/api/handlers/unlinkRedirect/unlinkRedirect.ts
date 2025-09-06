import { UnlinkRedirectData } from './UnlinkRedirectData';
import { remove } from '../../client/remove';
import { unlinkRedirectResponseSchema } from './unlinkRedirectResponseSchema';

export const unlinkRedirect = ({ id, pageId }: UnlinkRedirectData) =>
  remove('/redirects/:id?pageId=:pageId', { id, pageId }).then((result) =>
    unlinkRedirectResponseSchema.parse(result),
  );
