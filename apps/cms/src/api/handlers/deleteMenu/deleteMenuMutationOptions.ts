import { QueryClient, mutationOptions } from '@tanstack/react-query';
import { deleteMenu } from './deleteMenu';
import { menuKey } from '../../helpers/menuKey';

export const deleteMenuMutationOptions = (queryClient: QueryClient, id: string) =>
  mutationOptions<void, Error, void>({
    mutationKey: [...menuKey({ menuId: id }), 'delete'],
    mutationFn: () => deleteMenu(id),

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [...menuKey(), 'list'] });
      queryClient.removeQueries({ queryKey: menuKey({ menuId: id }) });
    },
  });