import { mutate } from '../../client/mutate';
import { menuSchema } from '../menus/menuSchemas';
import { z } from 'zod';

const updateMenuSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  description: z.string().optional(),
  data: z.array(z.object({
    id: z.string(),
    label: z.string(),
    url: z.string(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    children: z.array(z.any()).optional(),
  })).optional(),
});

export type UpdateMenuData = z.infer<typeof updateMenuSchema>;

export const updateMenu = (menuId: string, data: UpdateMenuData) =>
  mutate(`/menus/${menuId}`, {}, data).then((result) => menuSchema.parse(result));