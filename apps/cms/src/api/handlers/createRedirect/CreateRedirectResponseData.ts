import { createRedirectResponseSchema } from './createRedirectResponseSchema';
import z from 'zod';

export type CreateRedirectResponseData = z.infer<
  typeof createRedirectResponseSchema
>;
