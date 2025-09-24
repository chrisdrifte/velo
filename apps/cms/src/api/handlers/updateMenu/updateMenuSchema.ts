import { z } from 'zod';
import { menuItemSchema } from '../../schemas/menuItem';

export const updateMenuSchema = z.object({
  name: z.string().min(1).optional(),
  language: z.string().min(1).optional(),
  data: z.array(menuItemSchema).optional(),
});