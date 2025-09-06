import { CreateRedirectBody } from './CreateRedirectBody';
import { create } from '../../client/create';
import { createRedirectResponseSchema } from './createRedirectResponseSchema';

export const createRedirect = (body: CreateRedirectBody) =>
  create('/redirects', {}, body).then((result) =>
    createRedirectResponseSchema.parse(result),
  );
