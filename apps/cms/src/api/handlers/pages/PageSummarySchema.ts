import z from 'zod';

export const PageSummarySchema = z
  .object({
    id: z.uuid({ version: 'v4' }),
    name: z.string(),
  })
  .strict();

export type PageSummarySchema = z.infer<typeof PageSummarySchema>;
