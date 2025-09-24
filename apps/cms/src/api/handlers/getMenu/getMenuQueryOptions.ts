import { queryOptions } from '@tanstack/react-query';
import { menuKey } from '../../helpers/menuKey';
import { getMenu } from './getMenu';

export const getMenuQueryOptions = (id: string) =>
  queryOptions({
    queryKey: menuKey({ menuId: id }),
    queryFn: () => getMenu(id),
  });