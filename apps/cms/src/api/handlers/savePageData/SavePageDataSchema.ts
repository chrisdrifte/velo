import z from 'zod';

export const SavePageDataSchema = z.object({
  data: z.record(z.string(), z.unknown()),
});

export type SavePageDataSchema = z.infer<typeof SavePageDataSchema>;
