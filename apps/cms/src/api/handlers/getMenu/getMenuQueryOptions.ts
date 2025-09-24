import { queryOptions } from '@tanstack/react-query';
import { getMenu } from './getMenu';

export const getMenuQueryOptions = (menuId: string) =>
  queryOptions({
    queryKey: ['menus', 'detail', menuId],
    queryFn: () => getMenu(menuId),
  });