import { z } from 'zod';

export const pageRouteSummarySchema = z
  .object({
    id: z.uuid({ version: 'v4' }),
    language: z.string(),
    path: z.string(),
    pageId: z.uuid({ version: 'v4' }),
  })
  .strict();
