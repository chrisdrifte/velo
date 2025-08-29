import * as UI from '@velo/storefront-ui';

import { ComponentConfig, Slot } from '@measured/puck';

export type SectionProps = React.PropsWithChildren & { children: Slot };

export const Section: ComponentConfig<SectionProps> = {
  fields: {
    children: {
      type: 'slot',
    },
  },
  render: ({ children: Slot }) => (
    <UI.Section>
      <Slot minEmptyHeight={256} />
    </UI.Section>
  ),
};
