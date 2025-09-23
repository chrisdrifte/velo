import { PublishMenuResponseData } from './publishMenuResponseSchema';
import { publishMenu } from './publishMenu';

export const publishMenuMutationOptions = () => ({
  mutationFn: (data: { menuId: string }): Promise<PublishMenuResponseData> =>
    publishMenu(data),
});