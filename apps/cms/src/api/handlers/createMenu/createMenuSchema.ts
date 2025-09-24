import { z } from 'zod';
import { menuItemSchema } from '../../schemas/menuItem';

export const createMenuSchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  language: z.string().min(1),
  data: z.array(menuItemSchema),
});