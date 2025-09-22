import { z } from 'zod';

export type MenuItemV1 = {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItemV1[];
};

const menuItemV1Schema: z.ZodType<MenuItemV1> = z.lazy(() =>
  z.object({
    id: z.string(),
    label: z.string(),
    url: z.string(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    children: z.array(menuItemV1Schema).optional(),
  }),
);

export const cmsMenuPublishedV1Schema = z.object({
  type: z.literal('CmsMenuPublished@v1'),
  eventId: z.uuid(),
  slug: z.string(),
  name: z.string(),
  language: z.string(),
  items: z.array(menuItemV1Schema),
  contentHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/i, 'expected 64-char hex (sha256)'),
  publishedAt: z.iso.datetime(),
  occurredAt: z.iso.datetime(),
});