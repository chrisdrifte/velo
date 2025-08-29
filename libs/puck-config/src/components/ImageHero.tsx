import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type ImageHeroProps = UI.ImageHeroProps;

export const ImageHero: ComponentConfig<ImageHeroProps> = {
  fields: {
    sliderItems: {
      type: 'array',
      arrayFields: {
        id: {
          type: 'text',
        },
        url: {
          type: 'text',
        },
        description: {
          type: 'textarea',
        },
      },
      getItemSummary: (item, i) => `Item ${item.id ?? i}`,
      defaultItemProps: {
        id: '',
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
    },
    asideItems: {
      type: 'array',
      arrayFields: {
        id: {
          type: 'text',
        },
        url: {
          type: 'text',
        },
        description: {
          type: 'textarea',
        },
      },
      getItemSummary: (item, i) => `Item ${item.id ?? i}`,
      defaultItemProps: {
        id: '',
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
    },
  },
  defaultProps: {
    sliderItems: [
      {
        id: '1',
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
    ],
    asideItems: [
      {
        id: '1',
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
      {
        id: '2',
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
      {
        id: '3',
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
    ],
  },
  resolveData: async ({ props }) => {
    return {
      props: {
        ...props,
        sliderItems: (props.sliderItems ?? []).map((item, i) => ({
          ...item,
          id: item.id ?? String(i + 1),
        })),
        asideItems: (props.asideItems ?? []).map((item, i) => ({
          ...item,
          id: item.id ?? String(i + 1),
        })),
      },
    };
  },
  render: UI.ImageHero,
};
