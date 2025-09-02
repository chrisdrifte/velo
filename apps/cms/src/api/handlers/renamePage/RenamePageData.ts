import { renamePageSchema } from './renamePageSchema';
import z from 'zod';

export type RenamePageData = z.infer<typeof renamePageSchema>;
