import { create } from '../../client/create';
import { menuSchema } from '../menus/menuSchemas';
import { z } from 'zod';

const createMenuSchema = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  data: z.array(z.object({
    id: z.string(),
    label: z.string(),
    url: z.string(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    children: z.array(z.any()).optional(),
  })),
});

export type CreateMenuData = z.infer<typeof createMenuSchema>;

export const createMenu = (data: CreateMenuData) =>
  create('/menus', {}, data).then((result) => menuSchema.parse(result));