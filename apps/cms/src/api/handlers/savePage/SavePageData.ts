import { savePageSchema } from './savePageSchema';
import z from 'zod';

export type SavePageData = z.infer<typeof savePageSchema>;
