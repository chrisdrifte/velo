import type { Meta, StoryObj } from '@storybook/react-vite';

import { Image } from './Image';

const meta = {
  component: Image,
} satisfies Meta<typeof Image>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    url: 'https://picsum.photos/200',
    description: 'A placeholder image',
  },
};
