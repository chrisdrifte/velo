import { z } from 'zod';

export const AssetDtoSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  originalName: z.string(),
  nameSlug: z.string(),
  language: z.string(),
  format: z.string(),
  extension: z.string(),
  sizeBytes: z.number().positive(),
  urls: z.object({
    original: z.string().url(),
  }),
  createdAt: z.string().datetime(),
});

export type AssetDto = z.infer<typeof AssetDtoSchema>;