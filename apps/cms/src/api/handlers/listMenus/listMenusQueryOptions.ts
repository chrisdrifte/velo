import { queryOptions } from '@tanstack/react-query';
import { listMenus } from './listMenus';

export const listMenusQueryOptions = () =>
  queryOptions({
    queryKey: ['menus', 'list'],
    queryFn: listMenus,
  });