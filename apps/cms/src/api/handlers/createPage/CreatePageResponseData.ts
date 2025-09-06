import { createPageResponseSchema } from './createPageResponseSchema';
import z from 'zod';

export type CreatePageResponseData = z.infer<typeof createPageResponseSchema>;
