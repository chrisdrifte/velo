import { z } from 'zod';

export const PageRouteSummarySchema = z
  .object({
    id: z.uuid({ version: 'v4' }),
    language: z.string(),
    path: z.string(),
    pageId: z.uuid({ version: 'v4' }),
  })
  .strict();

export type PageRouteSummarySchema = z.infer<typeof PageRouteSummarySchema>;
