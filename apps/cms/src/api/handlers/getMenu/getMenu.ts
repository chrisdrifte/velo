import { get } from '../../client/get';
import { z } from 'zod';
import { MenuItemSchema } from '../../schemas/menus/MenuItemSchema';

const getMenuResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  language: z.string(),
  data: z.array(MenuItemSchema),
  updatedAt: z.string(),
});

export type GetMenuResponseData = z.infer<typeof getMenuResponseSchema>;

export const getMenu = (id: string) =>
  get('/menus/:id', { id }).then((result) =>
    getMenuResponseSchema.parse(result)
  );