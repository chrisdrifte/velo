import type { Meta, StoryObj } from '@storybook/react-vite';

import { Product } from './Product';
import { ProductImage } from './ProductImage';
import { ProductName } from './ProductName';
import { ProductContent } from './ProductContent';
import { ProductPrice } from './ProductPrice';

const meta = {
  component: Product,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof Product>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  decorators: [
    (Story) => (
      <div className="max-w-100 h-150 grid m-10">
        <Story />
      </div>
    ),
  ],
  args: {
    imageUrl: 'https://prd.place/400',
    heading: 'BRAND NAME',
    subheading: 'Thing LAS X300 feat. Koal Maq',
    price: '109,80 €',
    rrp: '259,80',
    children: (
      <>
        <ProductContent>
          <ProductImage />
          <ProductName />
        </ProductContent>

        <ProductPrice />
      </>
    ),
  },
};
