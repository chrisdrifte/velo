import { z } from 'zod';

// MenuItem schema - url is optional
export const MenuItemSchema: z.ZodType<{
  id: string;
  label: string;
  url?: string;
  children?: any[];
}> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    url: z.string().optional(),
    children: z.array(MenuItemSchema).optional(),
  })
);

export const cmsMenuPublishedV1Schema = z.object({
  type: z.literal('CmsMenuPublished@v1'),
  eventId: z.uuid(),
  slug: z.string(),
  language: z.string(),
  name: z.string(),
  items: z.array(MenuItemSchema),
  contentHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/i, 'expected 64-char hex (sha256)'),
  publishedAt: z.string().datetime(),
  occurredAt: z.string().datetime(),
});