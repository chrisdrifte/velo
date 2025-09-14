import { z } from 'zod';
import { AssetSchema } from './AssetSchema';

export const ListAssetsResponseSchema = z.object({
  items: z.array(AssetSchema),
  total: z.number().nonnegative(),
  page: z.number().positive(),
  limit: z.number().positive(),
});