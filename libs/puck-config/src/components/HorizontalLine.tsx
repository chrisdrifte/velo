import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type HorizontalLineProps = UI.HorizontalLineProps;

export const HorizontalLine: ComponentConfig<HorizontalLineProps> = {
  fields: {
    size: {
      label: 'Size',
      type: 'radio',
      options: [
        { label: 'None', value: 0 },
        { label: 'SM', value: 2 },
        { label: 'MD', value: 4 },
        { label: 'LG', value: 8 },
        { label: 'XL', value: 16 },
      ],
    },
  },
  defaultProps: {
    size: 0,
  },
  render: UI.HorizontalLine,
};
