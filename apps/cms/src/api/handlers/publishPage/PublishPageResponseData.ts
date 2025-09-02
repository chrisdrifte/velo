import { publishPageResponseSchema } from './publishPageResponseSchema';
import z from 'zod';

export type PublishPageResponseData = z.infer<typeof publishPageResponseSchema>;
