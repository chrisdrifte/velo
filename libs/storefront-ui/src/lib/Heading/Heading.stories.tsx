import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading } from './Heading';

const meta = {
  component: Heading,
  argTypes: {
    align: {
      control: { type: 'inline-radio' },
      options: ['left', 'center'],
      description: 'Horizontal alignment of the Heading.',
      table: { type: { summary: "'left' | 'center'" } },
    },
  },
} satisfies Meta<typeof Heading>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    align: 'left',
    children: 'Heading',
  },
};
