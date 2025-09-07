import { createPageRouteResponseSchema } from './createPageRouteResponseSchema';
import z from 'zod';

export type CreatePageRouteResponseData = z.infer<
  typeof createPageRouteResponseSchema
>;
