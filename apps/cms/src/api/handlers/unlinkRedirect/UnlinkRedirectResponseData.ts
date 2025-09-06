import { unlinkRedirectResponseSchema } from './unlinkRedirectResponseSchema';
import z from 'zod';

export type UnlinkRedirectResponseData = z.infer<
  typeof unlinkRedirectResponseSchema
>;
