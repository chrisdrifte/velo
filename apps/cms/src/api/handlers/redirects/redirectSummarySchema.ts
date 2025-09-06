import z from 'zod';

export const redirectSummarySchema = z
  .object({
    id: z.string(),
    language: z.string(),
    path: z.string(),
    url: z.string(),
    httpCode: z.union([z.literal(301), z.literal(302)]),
  })
  .strict();
