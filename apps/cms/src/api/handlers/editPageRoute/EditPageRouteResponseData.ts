import { editPageRouteResponseSchema } from './editPageRouteResponseSchema';
import z from 'zod';

export type EditPageRouteResponseData = z.infer<
  typeof editPageRouteResponseSchema
>;
