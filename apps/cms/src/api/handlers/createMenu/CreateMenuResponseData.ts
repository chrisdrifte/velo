import { createMenuResponseSchema } from './createMenuResponseSchema';
import z from 'zod';

export type CreateMenuResponseData = z.infer<typeof createMenuResponseSchema>;