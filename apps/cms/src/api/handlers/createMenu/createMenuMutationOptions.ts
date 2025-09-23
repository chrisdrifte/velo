import { CreateMenuData } from './CreateMenuData';
import { CreateMenuResponseData } from './createMenuResponseSchema';
import { createMenu } from './createMenu';

export const createMenuMutationOptions = () => ({
  mutationFn: (data: CreateMenuData): Promise<CreateMenuResponseData> =>
    createMenu(data),
});