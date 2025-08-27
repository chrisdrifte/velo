import { ComponentProps } from 'react';
import type { Config } from '@measured/puck';
import { Headline } from '@velo/storefront-ui';

export type PuckConfig = Config<{
  Headline: ComponentProps<typeof Headline>;
}>;

export const puckConfig: PuckConfig = {
  components: {
    Headline: {
      fields: {
        children: {
          type: 'text',
        },
      },
      render: Headline,
    },
  },
};
