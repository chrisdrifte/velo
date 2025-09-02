import z from 'zod';

export const savePageSchema = z.object({
  data: z.record(z.string(), z.unknown()),
});
