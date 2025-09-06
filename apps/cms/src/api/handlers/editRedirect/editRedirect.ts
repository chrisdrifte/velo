import { EditRedirectData } from './EditRedirectData';
import { editRedirectResponseSchema } from './editRedirectResponseSchema';
import { mutate } from '../../client/mutate';

export const editRedirect = ({ id, url, httpCode }: EditRedirectData) =>
  mutate('/redirects/:id', { id }, { url, httpCode }).then((result) =>
    editRedirectResponseSchema.parse(result),
  );
