import { remove } from '../../client/remove';
import { z } from 'zod';

const deleteMenuResponseSchema = z.object({
  message: z.string(),
});

export const deleteMenu = (menuId: string) =>
  remove(`/menus/${menuId}`).then((result) =>
    deleteMenuResponseSchema.parse(result),
  );