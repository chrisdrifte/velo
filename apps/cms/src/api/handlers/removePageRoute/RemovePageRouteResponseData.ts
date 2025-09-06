import { removePageRouteResponseSchema } from './removePageRouteResponseSchema';
import z from 'zod';

export type RemovePageRouteResponseData = z.infer<
  typeof removePageRouteResponseSchema
>;
