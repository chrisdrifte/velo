import z from 'zod';

export const editRedirectResponseSchema = z
  .object({
    id: z.uuidv4(),
    language: z.string(),
    path: z.string(),
    url: z.string(),
    httpCode: z.number(),
  })
  .strict();
