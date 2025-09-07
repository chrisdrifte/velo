import z from 'zod';

export const createPageRouteResponseSchema = z
  .object({
    id: z.uuidv4(),
    language: z.string(),
    path: z.string(),
    pageId: z.uuidv4(),
  })
  .strict();
