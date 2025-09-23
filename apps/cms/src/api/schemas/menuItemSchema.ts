import { z } from 'zod';

export const menuItemSchema: z.ZodType<MenuItem> = z.lazy(() =>
  z.object({
    id: z.string(),
    label: z.string(),
    url: z.string().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    children: z.array(menuItemSchema).optional(),
  }),
);

export interface MenuItem {
  id: string;
  label: string;
  url?: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

export type MenuItemData = z.infer<typeof menuItemSchema>;