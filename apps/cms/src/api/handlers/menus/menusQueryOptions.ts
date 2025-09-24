import { queryOptions } from '@tanstack/react-query';
import { menus } from './menus';
import { MenuSummaryData } from './types';

export const menusQueryOptions = () =>
  queryOptions<MenuSummaryData[]>({
    queryKey: ['menus'],
    queryFn: menus,
  });