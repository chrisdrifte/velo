import { cmsMenuPublishedV1Schema } from './cmsMenuPublishedV1Schema.js';
import { z } from 'zod';

export type CmsMenuPublishedV1Data = z.infer<typeof cmsMenuPublishedV1Schema>;