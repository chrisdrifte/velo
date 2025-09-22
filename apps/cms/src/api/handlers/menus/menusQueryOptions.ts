import { menuKey } from '../../helpers/menuKey';
import { menus } from './menus';
import { queryOptions } from '@tanstack/react-query';

export const menusQueryOptions = queryOptions({
  queryKey: [...menuKey(), 'list'],
  queryFn: () => menus(),
});