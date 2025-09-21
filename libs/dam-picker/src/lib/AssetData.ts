import { z } from 'zod';
import { AssetSchema } from './AssetSchema';

export type AssetData = z.infer<typeof AssetSchema>;