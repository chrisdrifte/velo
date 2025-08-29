import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type HeadingProps = React.PropsWithChildren & UI.HeadingProps;

export const Heading: ComponentConfig<HeadingProps> = {
  fields: {
    children: {
      type: 'text',
    },
    align: {
      label: 'Align',
      type: 'radio',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
      ],
    },
    uppercase: {
      label: 'Text case',
      type: 'radio',
      options: [
        { label: 'Normal', value: false },
        { label: 'Uppercase', value: true },
      ],
    },
  },
  render: UI.Heading,
};
