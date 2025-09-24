import { create } from '../../client/create';
import { createMenuSchema } from './createMenuSchema';
import type { CreateMenuData } from './types';

export async function createMenu(data: CreateMenuData) {
  const validatedData = createMenuSchema.parse(data);
  
  return create('/menus', {}, validatedData);
}