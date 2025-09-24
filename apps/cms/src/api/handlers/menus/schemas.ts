import { z } from 'zod';

const Primitive = z.union([z.string(), z.number(), z.boolean(), z.null()]);

export const MenuItemSchema: z.ZodType<any> = z.lazy(() => z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  url: z.string().min(1), // allow relative
  metadata: z.record(z.string(), Primitive).optional(),
  children: z.array(MenuItemSchema).optional(),
}));

export const viewMenuSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  data: z.array(MenuItemSchema),
  updatedAt: z.string(),
});

export const menuSummarySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  updatedAt: z.string(),
});

export const menuSummaryArraySchema = z.array(menuSummarySchema);