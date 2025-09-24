import { get } from '../../client/get';
import { z } from 'zod';

const getMenusResponseSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    language: z.string(),
    updatedAt: z.string(),
  })
);

export type GetMenusResponseData = z.infer<typeof getMenusResponseSchema>;

export const getMenus = () =>
  get('/menus').then((result) => getMenusResponseSchema.parse(result));