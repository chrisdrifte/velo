import { mutate } from '../../client/mutate';
import { updateMenuSchema } from './updateMenuSchema';
import type { UpdateMenuData } from './types';

export async function updateMenu(menuId: string, data: UpdateMenuData) {
  const validatedData = updateMenuSchema.parse(data);
  
  return mutate('/menus/{menuId}', { menuId }, validatedData);
}