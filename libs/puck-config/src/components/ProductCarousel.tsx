import * as UI from '@velo/storefront-ui';

import { ComponentConfig } from '@measured/puck';

export type ProductCarouselProps = UI.ProductCarouselProps;

export const ProductCarousel: ComponentConfig<ProductCarouselProps> = {
  fields: {
    items: {
      type: 'array',
      arrayFields: {
        id: {
          type: 'text',
        },
        imageUrl: {
          type: 'text',
        },
        heading: {
          type: 'text',
        },
        subheading: {
          type: 'text',
        },
        price: {
          type: 'text',
        },
        rrp: {
          type: 'text',
        },
      },
      getItemSummary: (item, i) =>
        `${(item.subheading ?? '').slice(0, 18)}${item.subheading?.length > 18 ? '...' : ''}`,
      defaultItemProps: {
        id: '',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
      min: 4,
      max: 16,
    },
  },
  defaultProps: {
    items: [
      {
        id: '1',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
      {
        id: '2',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
      {
        id: '3',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
      {
        id: '4',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
    ],
  },
  resolveData: async ({ props }) => {
    return {
      props: {
        ...props,
        items: (props.items ?? []).map((item, i) => ({
          ...item,
          id: item.id ?? String(i + 1),
        })),
      },
    };
  },
  render: UI.ProductCarousel,
};
