import z from 'zod';

export const PageSchema = z
  .object({
    name: z.string(),
    data: z.record(z.string(), z.unknown()),
  })
  .strict();

export type PageSchema = z.infer<typeof PageSchema>;
