import z from 'zod';

export const unlinkRedirectResponseSchema = z
  .object({
    id: z.uuidv4(),
    language: z.string(),
    path: z.string(),
    pageId: z.uuidv4(),
  })
  .strict();
