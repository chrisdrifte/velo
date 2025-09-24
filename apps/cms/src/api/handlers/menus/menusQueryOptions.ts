import { queryOptions } from '@tanstack/react-query';
import { menuKey } from '../../helpers/menuKey';
import { getMenus } from './getMenus';

export const menusQueryOptions = queryOptions({
  queryKey: [...menuKey(), 'list'],
  queryFn: getMenus,
});