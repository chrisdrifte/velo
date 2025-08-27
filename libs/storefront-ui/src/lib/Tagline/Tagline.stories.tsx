import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tagline } from './Tagline';

const meta = {
  component: Tagline,
} satisfies Meta<typeof Tagline>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Tagline',
  },
};
