import { z } from 'zod';
import { AssetDtoSchema } from './AssetDto';

export const ListAssetsResponseSchema = z.object({
  items: z.array(AssetDtoSchema),
  total: z.number().nonnegative(),
  page: z.number().positive(),
  limit: z.number().positive(),
});

export type ListAssetsResponse = z.infer<typeof ListAssetsResponseSchema>;