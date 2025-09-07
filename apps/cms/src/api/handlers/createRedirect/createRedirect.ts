import { CreateRedirectData } from './CreateRedirectData';
import { create } from '../../client/create';
import { createRedirectResponseSchema } from './createRedirectResponseSchema';

export const createRedirect = (body: CreateRedirectData) =>
  create('/redirects', {}, body).then((result) =>
    createRedirectResponseSchema.parse(result),
  );
