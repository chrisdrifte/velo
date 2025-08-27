import type { Meta, StoryObj } from '@storybook/react-vite';

import { Columns } from './Columns';

const meta = {
  component: Columns,
} satisfies Meta<typeof Columns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Columns',
  },
};
