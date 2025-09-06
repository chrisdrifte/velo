import z from 'zod';

export const createPageResponseSchema = z
  .object({
    id: z.uuidv4(),
    name: z.string(),
    data: z.object(),
  })
  .strict();
