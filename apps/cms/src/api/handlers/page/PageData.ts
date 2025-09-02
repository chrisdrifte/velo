import { pageSchema } from './pageSchema';
import z from 'zod';

export type PageData = z.infer<typeof pageSchema>;
