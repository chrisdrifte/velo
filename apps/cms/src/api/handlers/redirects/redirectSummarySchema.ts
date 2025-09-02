import z from 'zod';

export const redirectSummarySchema = z
  .object({
    id: z.string(),
    language: z.string(),
    path: z.string(),
    url: z.string(),
    httpCode: z.number(),
  })
  .strict();
