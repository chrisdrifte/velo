import type { Meta, StoryObj } from '@storybook/react-vite';

import { Headline } from './Headline';

const meta = {
  component: Headline,
  argTypes: {
    align: {
      control: { type: 'inline-radio' },
      options: ['left', 'center'],
      description: 'Horizontal alignment of the headline.',
      table: { type: { summary: "'left' | 'center'" } },
    },
  },
} satisfies Meta<typeof Headline>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    align: 'left',
    children: 'Headline',
  },
};
