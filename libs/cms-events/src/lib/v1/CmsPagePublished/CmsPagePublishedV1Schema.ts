import { z } from 'zod';

export const CmsRouteV1Schema = z.object({
  language: z.string(),
  path: z.string(),
});

export const CmsPagePublishedV1Schema = z.object({
  type: z.literal('CmsPagePublished@v1'),
  eventId: z.uuid(),
  name: z.string(),
  data: z.record(z.string(), z.unknown()),
  routes: z.array(CmsRouteV1Schema),
  contentHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/i, 'expected 64-char hex (sha256)'),
  publishedAt: z.iso.datetime(),
  occurredAt: z.iso.datetime(),
});

export type CmsPagePublishedV1Schema = z.infer<typeof CmsPagePublishedV1Schema>;
