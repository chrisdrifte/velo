import { ComponentProps } from 'react';
import type { Config } from '@measured/puck';
import { Heading } from '@velo/storefront-ui';

export type PuckConfig = Config<{
  Heading: ComponentProps<typeof Heading>;
}>;

export const puckConfig: PuckConfig = {
  components: {
    Heading: {
      fields: {
        children: {
          type: 'text',
        },
      },
      render: Heading,
    },
  },
};
