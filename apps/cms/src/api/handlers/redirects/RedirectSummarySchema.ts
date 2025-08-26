import z from 'zod';

export const RedirectSummarySchema = z
  .object({
    id: z.string(),
    language: z.string(),
    path: z.string(),
    url: z.string(),
    httpCode: z.number(),
  })
  .strict();

export type RedirectSummarySchema = z.infer<typeof RedirectSummarySchema>;
