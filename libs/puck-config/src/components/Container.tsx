import * as UI from '@velo/storefront-ui';

import { ComponentConfig, Slot } from '@measured/puck';

export type ContainerProps = React.PropsWithChildren & { children: Slot };

export const Container: ComponentConfig<ContainerProps> = {
  fields: {
    children: {
      type: 'slot',
    },
  },
  render: ({ children: Slot }) => (
    <UI.Container>
      <Slot minEmptyHeight={256} />
    </UI.Container>
  ),
};
