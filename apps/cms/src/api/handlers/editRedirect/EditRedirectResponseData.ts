import { editRedirectResponseSchema } from './editRedirectResponseSchema';
import z from 'zod';

export type EditRedirectResponseData = z.infer<
  typeof editRedirectResponseSchema
>;
