import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type TaglineProps = React.PropsWithChildren & UI.TaglineProps;

export const Tagline: ComponentConfig<TaglineProps> = {
  fields: {
    children: {
      type: 'textarea',
    },
    align: {
      label: 'Align',
      type: 'radio',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
      ],
    },
  },
  render: UI.Tagline,
};
