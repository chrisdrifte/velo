import type { Meta, StoryObj } from '@storybook/react-vite';

import { ImageHero } from './ImageHero';

const meta = {
  component: ImageHero,
  argTypes: {},
} satisfies Meta<typeof ImageHero>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    sliderItems: [
      {
        id: '1',
        url: 'https://picsum.photos/640/480',
        description: 'image',
      },
      {
        id: '2',
        url: 'https://picsum.photos/640/480',
        description: 'image',
      },
      {
        id: '3',
        url: 'https://picsum.photos/640/480',
        description: 'image',
      },
    ],
    asideItems: [
      {
        id: '1',
        url: 'https://picsum.photos/400/150',
        description: 'image',
      },
      {
        id: '2',
        url: 'https://picsum.photos/400/150',
        description: 'image',
      },
      {
        id: '3',
        url: 'https://picsum.photos/400/150',
        description: 'image',
      },
    ],
  },
};
