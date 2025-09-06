import { unlinkPageRouteResponseSchema } from './unlinkPageRouteResponseSchema';
import z from 'zod';

export type UnlinkPageRouteResponseData = z.infer<
  typeof unlinkPageRouteResponseSchema
>;
