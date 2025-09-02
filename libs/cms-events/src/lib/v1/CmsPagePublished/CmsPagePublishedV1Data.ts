import { cmsPagePublishedV1Schema } from './cmsPagePublishedV1Schema.js';
import { z } from 'zod';

export type CmsPagePublishedV1Data = z.infer<typeof cmsPagePublishedV1Schema>;
