import { z } from 'zod';

const menuItemSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    id: z.string(),
    label: z.string(),
    url: z.string(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    children: z.array(menuItemSchema).optional(),
  }),
);

export const menuSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  updatedAt: z.string(),
});

export const menuSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  data: z.array(menuItemSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const menuSummaryArraySchema = z.array(menuSummarySchema);