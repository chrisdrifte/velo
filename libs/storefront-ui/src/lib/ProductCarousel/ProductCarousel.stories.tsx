import type { Meta, StoryObj } from '@storybook/react-vite';

import { ProductCarousel } from './ProductCarousel';

const meta = {
  component: ProductCarousel,
  argTypes: {},
} satisfies Meta<typeof ProductCarousel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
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
      {
        id: '5',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
      {
        id: '6',
        imageUrl: 'https://prd.place/400',
        heading: 'BRAND NAME',
        subheading: 'Thing LAS X300 feat. Koal Maq',
        price: '109,80 €',
        rrp: '259,80',
      },
    ],
  },
};
