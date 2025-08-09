import { HeadingBlock } from '@velo/storefront-ui';

import type { Config } from '@measured/puck';
import { ComponentProps } from 'react';

export type PuckConfig = Config<{
  HeadingBlock: ComponentProps<typeof HeadingBlock>;
}>;

export const puckConfig: PuckConfig = {
  components: {
    HeadingBlock: {
      fields: {
        children: {
          type: 'text',
        },
      },
      render: HeadingBlock,
    },
  },
};
