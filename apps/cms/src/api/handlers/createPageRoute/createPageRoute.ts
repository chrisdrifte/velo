import { CreatePageRouteData } from './CreatePageRouteData';
import { create } from '../../client/create';
import { createPageRouteResponseSchema } from './createPageRouteResponseSchema';

export const createPageRoute = (body: CreatePageRouteData) =>
  create('/page-routes', {}, body).then((result) =>
    createPageRouteResponseSchema.parse(result),
  );
