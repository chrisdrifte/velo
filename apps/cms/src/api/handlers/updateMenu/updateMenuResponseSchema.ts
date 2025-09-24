import { z } from 'zod';
import { MenuItemSchema } from '../../schemas/menus/MenuItemSchema';

export const updateMenuResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  language: z.string(),
  data: z.array(MenuItemSchema),
  updatedAt: z.string(),
});