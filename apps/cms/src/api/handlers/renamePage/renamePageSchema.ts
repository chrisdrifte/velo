import z from 'zod';

export const renamePageSchema = z.object({
  name: z.string(),
});
