import { z } from 'zod';

// Define MenuItem schema for validation
const MenuItemSchema: z.ZodType<MenuItem> = z.lazy(() => z.object({
  id: z.string().min(1),
  label: z.string().min(1), 
  url: z.string().min(1), // allow relative paths
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
  children: z.array(MenuItemSchema).optional(),
}));

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

export type CmsMenuPublishedV1 = {
  type: 'CmsMenuPublished@v1';
  eventId: string; // uuid
  slug: string;
  name: string;
  language: string;
  items: MenuItem[];
  contentHash: string;   // sha256 hex
  publishedAt: string;   // ISO
  occurredAt: string;    // ISO (same as publishedAt for now)
};

export const routingKey = 'cms.menu.published.v1';

export const schema = z.object({
  type: z.literal('CmsMenuPublished@v1'),
  eventId: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  language: z.string(),
  items: z.array(MenuItemSchema),
  contentHash: z.string().length(64),
  publishedAt: z.string().datetime(),
  occurredAt: z.string().datetime(),
});

export { MenuItemSchema };