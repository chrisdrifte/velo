import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type ParagraphProps = React.PropsWithChildren & UI.ParagraphProps;

export const Paragraph: ComponentConfig<ParagraphProps> = {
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
  render: UI.Paragraph,
};
