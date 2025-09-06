import z from 'zod';

export const editPageRouteResponseSchema = z
  .object({
    id: z.uuidv4(),
    language: z.string(),
    path: z.string(),
    pageId: z.uuidv4(),
  })
  .strict();
