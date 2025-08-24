import type { Meta, StoryObj } from '@storybook/react-vite';

import { HeadingBlock } from './HeadingBlock';

const meta = {
  component: HeadingBlock,
} satisfies Meta<typeof HeadingBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Heading',
  },
};
