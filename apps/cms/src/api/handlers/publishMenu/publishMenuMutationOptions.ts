import { QueryClient, mutationOptions } from '@tanstack/react-query';
import { publishMenu } from './publishMenu';
import { menuKey } from '../../helpers/menuKey';

export const publishMenuMutationOptions = (queryClient: QueryClient, id: string) =>
  mutationOptions<{ message: string; event: any }, Error, void>({
    mutationKey: [...menuKey({ menuId: id }), 'publish'],
    mutationFn: () => publishMenu(id),

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [...menuKey(), 'list'] });
      queryClient.invalidateQueries({ queryKey: menuKey({ menuId: id }) });
    },
  });