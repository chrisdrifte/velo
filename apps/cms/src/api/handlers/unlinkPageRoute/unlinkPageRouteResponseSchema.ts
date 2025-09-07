import z from 'zod';

export const unlinkPageRouteResponseSchema = z
  .object({
    id: z.uuidv4(),
    language: z.string(),
    path: z.string(),
    url: z.string(),
    httpCode: z.union([z.literal(301), z.literal(302)]),
  })
  .strict();
