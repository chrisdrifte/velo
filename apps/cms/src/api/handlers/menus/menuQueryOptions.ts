import { menuKey } from '../../helpers/menuKey';
import { menu } from './menu';
import { queryOptions } from '@tanstack/react-query';

export const menuQueryOptions = (menuId: string) =>
  queryOptions({
    queryKey: [...menuKey(menuId)],
    queryFn: () => menu(menuId),
  });