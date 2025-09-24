import { updateMenuResponseSchema } from './updateMenuResponseSchema';
import z from 'zod';

export type UpdateMenuResponseData = z.infer<typeof updateMenuResponseSchema>;