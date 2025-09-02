import z from 'zod';

export const pageSummarySchema = z
  .object({
    id: z.uuid({ version: 'v4' }),
    name: z.string(),
  })
  .strict();
