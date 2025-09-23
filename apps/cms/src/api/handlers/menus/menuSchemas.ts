import { z } from 'zod';
import { menuItemSchema } from '../../schemas/menuItemSchema';

export const menuSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  language: z.string(),
});

export const menuSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  language: z.string(),
  data: z.array(menuItemSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const menuSummaryArraySchema = z.array(menuSummarySchema);