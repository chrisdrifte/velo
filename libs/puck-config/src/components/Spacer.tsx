import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type SpacerProps = UI.SpacerProps;

export const Spacer: ComponentConfig<SpacerProps> = {
  fields: {
    size: {
      label: 'Size',
      type: 'radio',
      options: [
        { label: 'SM', value: 2 },
        { label: 'MD', value: 4 },
        { label: 'LG', value: 8 },
        { label: 'XL', value: 16 },
      ],
    },
  },
  defaultProps: {
    size: 4,
  },
  render: UI.Spacer,
};
