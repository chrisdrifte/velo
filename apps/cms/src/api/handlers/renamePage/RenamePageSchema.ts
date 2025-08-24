import z from 'zod';

export const RenamePageSchema = z.object({
  name: z.string(),
});

export type RenamePageSchema = z.infer<typeof RenamePageSchema>;
