import { z } from 'zod';
import { ListAssetsResponseSchema } from './ListAssetsResponseSchema';

export type ListAssetsResponseData = z.infer<typeof ListAssetsResponseSchema>;