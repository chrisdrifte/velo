import { z } from 'zod';

export type MenuItem = {
  id: string;
  label: string;
  url?: string;
  children?: MenuItem[];
};

export const MenuItemSchema: z.ZodType<MenuItem> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    url: z.string().optional(),
    children: z.array(MenuItemSchema).optional(),
  })
);